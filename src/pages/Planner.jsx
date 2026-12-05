import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector, useDispatch } from 'react-redux';
import {
  Plus,
  Minus,
  Trash2,
  Sparkles,
  ShoppingBag,
  CheckCircle,
  Clock,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Wallet as WalletIcon,
  AlertTriangle,
  Award,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { redeemPointsForPurchase, selectPoints } from '../redux/rewardsSlice';
import { getEcoClaimStatus, markEcoClaimLocally } from '../utils/ecoEligibility';
import Button from '../common/Button';
import Alert from '../common/Alert';
import Modal from '../common/Modal';
import { plannerCheckoutSchema } from '../utils/validators';
import { fallbackJuices } from '../data/fallbackJuices';

/**
 * UNIT III, IV & V: JUICE PLANNER MODULE
 * Multi-item state management, derived pricing via useMemo (inside usePlanner),
 * controlled form inputs, Zod validation, and React Query mutations.
 */
export const Planner = () => {
  const {
    items,
    frequency,
    deliverySlot,
    startDate,
    planName,
    planSummary,
    totalBottlesPerDay,
    updateQuantity,
    updateBottleSize,
    removeJuice,
    clearPlanner,
    setFrequency,
    setDeliverySlot,
    setStartDate,
    setPlanName,
    addJuiceToPlanner,
  } = usePlanner();

  const { isAuthenticated, user, updateWalletBalance } = useAuth();
  const ecoPoints = useSelector(selectPoints);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Controlled form state for delivery details
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.address ? `${user.address.street || ''}, ${user.address.city || ''}` : 'LPU Hostel Block 3'
  );
  const [contactPhone, setContactPhone] = useState(user?.phone || '+91 98123 45678');
  const [paymentMethod, setPaymentMethod] = useState('wallet');
  const [useEcoPoints, setUseEcoPoints] = useState(false);
  const [formError, setFormError] = useState('');
  const [quickAddCategory, setQuickAddCategory] = useState('All');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isInsufficientFundsOpen, setIsInsufficientFundsOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [upiId, setUpiId] = useState('student@upi');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');

  const { data: ecoClaimStatus = { isLocked: false } } = useQuery({
    queryKey: ['eco-claim-status', user?.id],
    queryFn: () => getEcoClaimStatus(user?.id),
    enabled: Boolean(isAuthenticated && user?.id),
  });
  const isEcoClaimLocked = Boolean(isAuthenticated && ecoClaimStatus?.isLocked);

  const ecoDiscount =
    useEcoPoints && !isEcoClaimLocked ? Math.min(ecoPoints, planSummary.dailyTotal) : 0;
  const payableNow = Math.max(0, planSummary.dailyTotal - ecoDiscount);

  // Fetch available juices for the quick-add selector tray
  const { data: allJuices = fallbackJuices } = useQuery({
    queryKey: ['juices'],
    queryFn: async () => {
      try {
        const res = await api.get('/juices');
        if (res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {
        // Fallback below
      }
      if (supabase) {
        try {
          const { data } = await supabase.from('juices').select('*');
          if (data && data.length > 0) {
            return data.map((j) => ({
              _id: j.id,
              name: j.name,
              category: j.category,
              basePrice: Number(j.base_price),
              image: j.image,
            }));
          }
        } catch {}
      }
      return fallbackJuices;
    },
    initialData: fallbackJuices,
  });

  // Mutation to submit subscription to backend or direct Supabase Cloud
  const subscriptionMutation = useMutation({
    mutationFn: async (payload) => {
      // 1. Try Express API primary route
      try {
        const res = await api.post('/subscriptions', payload);
        if (res.data && res.data.success) {
          return res.data;
        }
      } catch (apiErr) {
        console.warn('API subscription call notice, activating direct Supabase fallback:', apiErr.message);
      }

      // 2. Direct Supabase Fallback (ensures 100% reliable subscription activation on Vercel)
      if (supabase && (user?.id || user?._id)) {
        const userId = user.id || user._id;
        const subId = 'sub_' + Date.now();
        const orderId = 'ord_' + Date.now();
        const rawOrderAmount = payload.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
        const orderAmount = Math.max(0, rawOrderAmount - (Number(payload.ecoPointsUsed) || 0));

        // Ensure profile exists in Supabase profiles table to satisfy foreign key constraint
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, wallet_balance')
          .eq('id', userId)
          .maybeSingle();

        const currentBal = Number(profile?.wallet_balance ?? user?.walletBalance ?? 0);
        const isWalletPayment = payload.paymentMethod === 'wallet';
        if (isWalletPayment && currentBal < orderAmount) {
          throw new Error('Insufficient wallet balance. Please add funds or pay via UPI/Card.');
        }
        const newBal = isWalletPayment ? currentBal - orderAmount : currentBal;

        if (!profile) {
          await supabase.from('profiles').upsert([
            {
              id: userId,
              name: user?.name || 'Student Customer',
              email: user?.email || `${userId}@juicetech.com`,
              role: user?.role || 'customer',
              phone: user?.phone || '',
              wallet_balance: newBal,
            },
          ]);
        } else if (isWalletPayment) {
          await supabase.from('profiles').update({ wallet_balance: newBal }).eq('id', userId);
        }

        // Insert into subscriptions table
        const { data: newSub, error: subErr } = await supabase
          .from('subscriptions')
          .insert([
            {
              id: subId,
              user_id: userId,
              plan_name: payload.planName || 'Custom Wellness Plan',
              items: payload.items,
              frequency: payload.frequency || 'Daily',
              delivery_slot: payload.deliverySlot || '6:00 AM - 8:00 AM',
              start_date: payload.startDate || new Date().toISOString().split('T')[0],
              next_delivery_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              monthly_total: Number(payload.monthlyTotal),
              discount_applied: 10,
              status: 'active',
            },
          ])
          .select()
          .single();

        if (subErr) {
          console.error('Supabase subscription insert error:', subErr);
          throw new Error(subErr.message || 'Failed to activate the subscription in database.');
        }

        // Insert initial scheduled delivery into orders table
        try {
          await supabase.from('orders').insert([
            {
              id: orderId,
              user_id: userId,
              subscription_id: subId,
              items: payload.items.map((i) => ({
                juiceName: i.juiceName,
                bottleSize: i.bottleSize,
                quantity: i.quantity,
                price: i.unitPrice * i.quantity,
              })),
              delivery_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              delivery_slot: payload.deliverySlot || '6:00 AM - 8:00 AM',
              status: 'Scheduled',
              total_amount: orderAmount,
              is_paid: true,
              delivery_address: {
                street: payload.deliveryAddress || 'Campus Hostel',
                city: 'Phagwara',
                state: 'Punjab',
                pincode: '144411',
              },
            },
          ]);
        } catch (ordErr) {
          console.warn('Initial delivery order creation notice:', ordErr.message);
        }

        // Record initial ledger transaction in transactions table
        try {
          const methodLabel =
            payload.paymentMethod === 'upi'
              ? `Simulated UPI (${upiId || 'student@upi'})`
              : payload.paymentMethod === 'card'
              ? 'Simulated Card Payment'
              : 'Wallet Debit';

          await supabase.from('transactions').insert([
            {
              id: 'txn_' + Date.now(),
              user_id: userId,
              type: 'debit',
              amount: orderAmount,
              description: `Subscription activation (${methodLabel}): ${payload.planName || 'Custom Plan'}`,
              status: 'Completed',
              balance_after: newBal,
            },
          ]);
        } catch (txnErr) {
          console.warn('Transaction record notice:', txnErr.message);
        }

        // Update local wallet in AuthContext
        if (typeof updateWalletBalance === 'function') {
          updateWalletBalance(newBal);
        }

        return {
          success: true,
          message: 'Subscription created in Supabase database! Your fresh juices are scheduled.',
          data: newSub,
          source: 'supabase_direct',
        };
      }

      // 3. In-memory demo fallback for offline viva
      return {
        success: true,
        message: 'Subscription scheduled successfully (Demo Mode)!',
        source: 'local_demo',
      };
    },
    onSuccess: (_, variables) => {
      if (variables?.ecoPointsUsed > 0) {
        dispatch(redeemPointsForPurchase(variables.ecoPointsUsed));
        markEcoClaimLocally(user?.id || user?._id);
        queryClient.invalidateQueries({ queryKey: ['eco-claim-status', user?.id] });
        setUseEcoPoints(false);
      }
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      clearPlanner();
      navigate('/subscriptions', {
        state: { message: '🎉 Your subscription has been scheduled successfully!' },
      });
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Failed to activate the subscription.');
    },
  });

  const handleCheckout = (e) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Please add at least one cold-pressed juice to your planner.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/planner' } } });
      return;
    }

    // Validate using Zod schema
    const validation = plannerCheckoutSchema.safeParse({
      deliverySlot,
      startDate,
      deliveryAddress,
      contactPhone,
      paymentMethod,
    });

    if (!validation.success) {
      setFormError(validation.error.issues[0]?.message || 'Please fill in all delivery details.');
      return;
    }

    // Prepare API payload and open Simulated Payment Checkout Modal
    const payload = {
      planName,
      items: items.map((i) => ({
        juice: i.juiceId,
        juiceName: i.juiceName,
        bottleSize: i.bottleSize,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      frequency,
      deliverySlot,
      startDate,
      monthlyTotal: planSummary.finalMonthlyTotal,
      deliveryAddress,
      contactPhone,
      paymentMethod,
      ecoPointsUsed: ecoDiscount,
    };

    setPendingPayload(payload);
    if (paymentMethod === 'wallet' && (user?.walletBalance ?? 0) < payableNow) {
      setIsInsufficientFundsOpen(true);
      return;
    }
    setIsPaymentModalOpen(true);
  };

  const handleConfirmSimulatedPayment = (e) => {
    e.preventDefault();
    if (!pendingPayload) return;
    if (paymentMethod === 'wallet' && (user?.walletBalance ?? 0) < payableNow) {
      setIsPaymentModalOpen(false);
      setIsInsufficientFundsOpen(true);
      return;
    }
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsPaymentModalOpen(false);
      subscriptionMutation.mutate({
        ...pendingPayload,
        paymentMethod,
        ecoPointsUsed: ecoDiscount,
      });
    }, 1000);
  };

  const filteredQuickJuices = allJuices.filter(
    (j) => quickAddCategory === 'All' || j.category === quickAddCategory
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-citrus-600">
          Custom Wellness Engine
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Fruit Juice Subscription Planner
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Design your personalized recurring fruit juice box. Choose fresh blends, select daily quantities, choose your preferred bottle sizes, and enjoy dawn doorstep deliveries.
        </p>
      </div>

      {formError && <Alert type="error" message={formError} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Left 2 Columns: Items Selection & Schedule Configuration */}
        <div className="lg:col-span-2 space-y-8">
          {/* STEP 1: CURRENT SELECTED JUICES */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  Selected Juices in Your Box
                </h2>
                <span className="text-xs text-slate-400">
                  {items.length === 0
                    ? 'No juices selected yet'
                    : `${totalBottlesPerDay} bottle${totalBottlesPerDay > 1 ? 's' : ''} per delivery cycle`}
                </span>
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearPlanner}
                  className="text-xs text-rose-500 hover:text-rose-700 font-medium flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700">Your Planner is Empty</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Pick your favorite blends below or browse the catalogue to add juices to your daily box.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={`${item.juiceId}-${item.bottleSize}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    {/* Thumbnail & Title */}
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.juiceName}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-xs flex-shrink-0"
                      />
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{item.juiceName}</h4>
                        <span className="text-[11px] text-slate-400 block">{item.category}</span>
                        <span className="text-xs font-semibold text-brand-700">
                          ₹{item.unitPrice} <span className="text-[10px] text-slate-400">/ bottle</span>
                        </span>
                      </div>
                    </div>

                    {/* Size & Quantity Controls */}
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      {/* Bottle Size Selector */}
                      <select
                        value={item.bottleSize}
                        onChange={(e) => updateBottleSize(item.juiceId, item.bottleSize, e.target.value)}
                        className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      >
                        <option value="250ml">250ml Mini</option>
                        <option value="500ml">500ml Standard</option>
                        <option value="1000ml">1000ml Jumbo</option>
                      </select>

                      {/* Quantity Counter (+ / -) */}
                      <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.juiceId, item.bottleSize, item.quantity - 1)}
                          className="w-6 h-6 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.juiceId, item.bottleSize, item.quantity + 1)}
                          className="w-6 h-6 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line Item Total */}
                      <div className="text-right min-w-[70px]">
                        <span className="text-sm font-extrabold text-slate-900 block">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                        <span className="text-[10px] text-slate-400">per delivery</span>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeJuice(item.juiceId, item.bottleSize)}
                        className="text-slate-400 hover:text-rose-500 p-1"
                        title="Remove juice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* QUICK ADD MORE JUICES TRAY */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Quick-Add Blends to Your Plan ({filteredQuickJuices.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Detox Greens', 'Immunity Citrus', 'Energy Boosters', 'Pure Fruit', 'Protein & Recovery'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setQuickAddCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                        quickAddCategory === cat
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredQuickJuices.map((j) => (
                  <button
                    key={j._id}
                    type="button"
                    onClick={() => addJuiceToPlanner(j, '500ml', 1)}
                    className="p-3 bg-slate-50 hover:bg-brand-50/60 rounded-2xl border border-slate-100 text-left transition-colors flex items-center justify-between group"
                  >
                    <div className="truncate pr-1">
                      <p className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-700">
                        {j.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">₹{j.basePrice} (500ml)</p>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-white group-hover:bg-brand-600 group-hover:text-white text-slate-600 flex items-center justify-center text-xs flex-shrink-0 shadow-xs transition-colors">
                      +
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STEP 2: DELIVERY FREQUENCY & TIME SLOT */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
              <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs flex items-center justify-center font-bold">
                2
              </span>
              Delivery Schedule & Frequency
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  id: 'Daily',
                  title: 'Daily Routine (7 Days/Week)',
                  desc: 'Delivered fresh every morning. 30 deliveries/mo.',
                  badge: '10% OFF',
                },
                {
                  id: 'Mon-Fri Workdays',
                  title: 'Mon - Fri Workdays',
                  desc: 'Perfect for campus & office schedules. ~22 deliveries/mo.',
                  badge: '7% OFF',
                },
                {
                  id: 'Alternate Days',
                  title: 'Alternate Days',
                  desc: 'Delivered every other day. ~15 deliveries/mo.',
                  badge: '5% OFF',
                },
                {
                  id: 'Weekly',
                  title: 'Weekly Weekend Detox',
                  desc: 'Delivered every Saturday morning. 4 deliveries/mo.',
                  badge: '5% OFF',
                },
              ].map((f) => (
                <div
                  key={f.id}
                  onClick={() => setFrequency(f.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    frequency === f.id
                      ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-bold text-slate-900">{f.title}</h4>
                    <span className="text-[10px] font-bold bg-citrus-100 text-citrus-800 px-2 py-0.5 rounded-full">
                      {f.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Time Slot & Start Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Preferred Delivery Slot
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-brand-500">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="6:00 AM - 8:00 AM">6:00 AM - 8:00 AM (Recommended Early Dawn)</option>
                    <option value="8:00 AM - 10:00 AM">8:00 AM - 10:00 AM (Breakfast Slot)</option>
                    <option value="5:00 PM - 7:00 PM">5:00 PM - 7:00 PM (Post-Workout Evening)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Subscription Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          {/* STEP 3: DELIVERY DETAILS & ADDRESS */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
              <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs flex items-center justify-center font-bold">
                3
              </span>
              Delivery Address & Contact
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Delivery Street Address
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. LPU Hostel Block 3, Room 412, Phagwara, Punjab"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98123 45678"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Custom Plan Label
                  </label>
                  <input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="e.g. Exam Detox Box"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Live Summary & Checkout Card */}
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-lg space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 block">
                Subscription Order Summary
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                {planName || 'Custom Plan'}
              </h3>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Selected Juices:</span>
                <span className="font-bold text-slate-800">{items.length} recipes</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Daily Bottles:</span>
                <span className="font-bold text-slate-800">{totalBottlesPerDay} bottles</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Per Delivery Subtotal:</span>
                <span className="font-bold text-slate-800">₹{planSummary.dailyTotal}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Monthly Deliveries:</span>
                <span className="font-bold text-slate-800">{planSummary.daysPerMonth} days ({frequency})</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Total Monthly Bottles:</span>
                <span className="font-bold text-slate-800">{planSummary.totalBottlesPerMonth} bottles</span>
              </div>

              <div className="border-t border-slate-100 my-2 pt-2 space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Gross Monthly Total:</span>
                  <span>₹{planSummary.rawMonthlyTotal}</span>
                </div>
                <div className="flex items-center justify-between text-emerald-600 font-semibold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Plan Discount ({planSummary.discountPercentage}%):
                  </span>
                  <span>-₹{planSummary.discountAmount}</span>
                </div>
              </div>

              {/* Final Net Amount */}
              <div className="border-t border-slate-200 pt-3 flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Total Subscription</span>
                  <span className="text-[10px] text-slate-400">All taxes & glass bottle packaging included</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-brand-700">
                    ₹{planSummary.finalMonthlyTotal}
                  </span>
                  <span className="text-[11px] text-slate-400 block">/ month</span>
                </div>
              </div>
            </div>

            {/* Eco-Rewards Points Redemption */}
            <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200 space-y-2">
              <label className="flex items-center justify-between cursor-pointer text-xs">
                <span className="flex items-center gap-2 font-bold text-emerald-900">
                  <input
                    type="checkbox"
                    checked={useEcoPoints && !isEcoClaimLocked}
                    disabled={ecoPoints <= 0 || isEcoClaimLocked}
                    onChange={(e) => setUseEcoPoints(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 disabled:opacity-50"
                  />
                  <Award className="w-4 h-4 text-emerald-600" />
                  Use Eco-Rewards Points
                </span>
                <span className="font-bold text-emerald-700">{ecoPoints} pts (₹{ecoPoints})</span>
              </label>
              {isEcoClaimLocked && (
                <p className="text-[11px] font-medium text-amber-800 bg-amber-100/70 px-2.5 py-1.5 rounded-lg">
                  Locked until your next order &amp; glass bottle return refund.
                </p>
              )}
              {useEcoPoints && ecoDiscount > 0 && (
                <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800 pt-1 border-t border-emerald-200/70">
                  <span>First Delivery Eco Discount:</span>
                  <span>-₹{ecoDiscount}</span>
                </div>
              )}
            </div>

            {/* Payment Source Selection */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                Billing Method (Simulated)
              </span>
              <div className="space-y-2 text-xs">
                <label className="flex items-center justify-between cursor-pointer font-medium text-slate-700">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                      className="text-brand-600 focus:ring-brand-500"
                    />
                    JuiceTech Wallet
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    ₹{Math.max(0, user?.walletBalance ?? 0)}
                    {(user?.walletBalance ?? 0) < 0 && ` (Debt: ₹${Math.abs(user.walletBalance)})`}
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  UPI (GPay / PhonePe / Paytm)
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="text-brand-600 focus:ring-brand-500"
                  />
                  Debit / Credit Card
                </label>
              </div>
            </div>

            {/* Checkout CTA */}
            <div className="space-y-3">
              <Button
                variant="primary"
                size="lg"
                onClick={handleCheckout}
                isLoading={subscriptionMutation.isPending}
                disabled={items.length === 0}
                className="w-full font-bold shadow-md shadow-brand-600/30"
                icon={CheckCircle}
              >
                {isAuthenticated ? 'Schedule & Activate Subscription' : 'Log In to Confirm Subscription'}
              </Button>

              <div className="text-center text-[11px] text-slate-400 space-y-1">
                <p className="flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Academic Demonstration Mode. No real card required.
                </p>
                <p>Pause or cancel subscription anytime from your dashboard.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Payment Gateway Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => !isProcessingPayment && setIsPaymentModalOpen(false)}
        title="JuiceTech Simulated Payment"
      >
        <form onSubmit={handleConfirmSimulatedPayment} className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-bold block">
                First Delivery Activation
              </span>
              <p className="text-sm font-bold text-slate-900">{planName || 'Custom Wellness Box'}</p>
              <span className="text-[11px] text-slate-500">
                {frequency} • {deliverySlot}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Pay Now</span>
              <span className="text-2xl font-black text-brand-700">₹{payableNow}</span>
              {ecoDiscount > 0 && (
                <span className="text-[10px] font-semibold text-emerald-600 block">
                  Includes -₹{ecoDiscount} Eco Points
                </span>
              )}
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'upi', label: 'UPI', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
              { id: 'wallet', label: 'Wallet', icon: WalletIcon },
            ].map((m) => {
              const Icon = m.icon;
              const active = paymentMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    active
                      ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {paymentMethod === 'upi' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Simulated UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okaxis"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                required
              />
              <p className="text-[11px] text-slate-400">Demo mode: No real UPI app or money is charged.</p>
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Simulated Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  defaultValue="12/28"
                  aria-label="Expiry"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                />
                <input
                  type="password"
                  defaultValue="123"
                  aria-label="CVV"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                />
              </div>
            </div>
          )}

          {paymentMethod === 'wallet' && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                (user?.walletBalance ?? 0) < payableNow
                  ? 'bg-rose-50 border-rose-200'
                  : 'bg-emerald-50/70 border-emerald-200'
              }`}
            >
              <p
                className={`font-semibold ${
                  (user?.walletBalance ?? 0) < payableNow
                    ? 'text-rose-900'
                    : 'text-emerald-900'
                }`}
              >
                Current Wallet Balance: ₹{user?.walletBalance ?? 0}
              </p>
              {(user?.walletBalance ?? 0) < payableNow && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] text-rose-700 font-semibold">
                    Insufficient Funds (short by ₹{payableNow - (user?.walletBalance ?? 0)}). You cannot complete this payment via Wallet until you add money.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaymentModalOpen(false);
                      navigate('/wallet');
                    }}
                    className="text-xs font-bold text-rose-700 underline hover:text-rose-900"
                  >
                    + Add Money in Digital Wallet →
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <Button
              variant="ghost"
              disabled={isProcessingPayment}
              onClick={() => setIsPaymentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={paymentMethod === 'wallet' && (user?.walletBalance ?? 0) < payableNow}
              isLoading={isProcessingPayment || subscriptionMutation.isPending}
            >
              {isProcessingPayment
                ? 'Processing Payment...'
                : paymentMethod === 'wallet' && (user?.walletBalance ?? 0) < payableNow
                ? 'Insufficient Funds'
                : `Pay ₹${payableNow} & Activate`}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Insufficient Wallet Balance Popup */}
      <Modal
        isOpen={isInsufficientFundsOpen}
        onClose={() => setIsInsufficientFundsOpen(false)}
        title="Insufficient Wallet Balance"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-base font-extrabold text-slate-900">
              Insufficient Funds in Wallet
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              This subscription activation requires{' '}
              <strong className="text-slate-900">₹{payableNow}</strong>, but your current
              JuiceTech Wallet balance is{' '}
              <strong className="text-rose-600">₹{Math.max(0, user?.walletBalance ?? 0)}</strong>.
            </p>
            <p className="text-[11px] font-semibold text-rose-600">
              You need ₹{Math.max(0, payableNow - (user?.walletBalance ?? 0))} more to pay via Wallet.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                setIsInsufficientFundsOpen(false);
                setPaymentMethod('upi');
                setIsPaymentModalOpen(true);
              }}
            >
              Pay via UPI / Card
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setIsInsufficientFundsOpen(false);
                navigate('/wallet');
              }}
            >
              Add Money in Wallet
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Planner;
