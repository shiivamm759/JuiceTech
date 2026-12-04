import Subscription from '../models/Subscription.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { getDBStatus } from '../config/db.js';
import { supabase, isSupabaseReady } from '../config/supabase.js';
import { mockSubscriptions, mockOrders, mockTransactions, mockUsers } from './mockStore.js';

const mapSupabaseSub = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.user_id,
  planName: row.plan_name,
  items: row.items || [],
  frequency: row.frequency,
  deliverySlot: row.delivery_slot,
  startDate: row.start_date,
  nextDeliveryDate: row.next_delivery_date,
  monthlyTotal: Number(row.monthly_total),
  discountApplied: Number(row.discount_applied || 10),
  status: row.status,
  createdAt: row.created_at,
});

/**
 * @desc    Create a new subscription from Planner
 * @route   POST /api/subscriptions
 * @access  Private
 */
export const createSubscription = async (req, res) => {
  try {
    const { items, frequency, deliverySlot, startDate, monthlyTotal, planName, paymentMethod = 'wallet' } = req.body;
    const userId = req.user._id || req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one juice to subscribe.' });
    }

    const subId = 'sub_' + Date.now();
    const orderId = 'ord_' + Date.now();
    const orderAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    // 1. Supabase PostgreSQL Integration
    if (isSupabaseReady()) {
      try {
        // Ensure profile exists in profiles table to prevent foreign key errors
        const { data: profileCheck } = await supabase
          .from('profiles')
          .select('id, wallet_balance')
          .eq('id', userId)
          .maybeSingle();

        if (paymentMethod === 'wallet') {
          const checkBal = Number(profileCheck?.wallet_balance ?? 0);
          if (checkBal < orderAmount) {
            return res.status(400).json({
              success: false,
              message: `Insufficient wallet balance (₹${checkBal}). Required: ₹${orderAmount}. Please recharge your wallet or use UPI/Card.`,
            });
          }
        }

        if (!profileCheck) {
          await supabase.from('profiles').upsert([
            {
              id: userId,
              name: req.user.name || 'Student Customer',
              email: req.user.email || `${userId}@juicetech.com`,
              role: req.user.role || 'customer',
              phone: req.user.phone || '',
              wallet_balance: 500,
            },
          ]);
        }

        const { data: createdSub, error: subErr } = await supabase
          .from('subscriptions')
          .insert([
            {
              id: subId,
              user_id: userId,
              plan_name: planName || 'Custom Wellness Plan',
              items,
              frequency: frequency || 'Daily',
              delivery_slot: deliverySlot || '6:00 AM - 8:00 AM',
              start_date: startDate || new Date().toISOString().split('T')[0],
              next_delivery_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              monthly_total: Number(monthlyTotal),
              discount_applied: 10,
              status: 'active',
            },
          ])
          .select()
          .single();

        if (subErr) {
          console.warn('⚠️ Supabase create subscription insert error:', subErr.message);
        }

        if (!subErr && createdSub) {
          // Generate scheduled first delivery order in Supabase
          await supabase.from('orders').insert([
            {
              id: orderId,
              user_id: userId,
              subscription_id: subId,
              items: items.map((i) => ({
                juiceName: i.juiceName,
                bottleSize: i.bottleSize,
                quantity: i.quantity,
                price: i.unitPrice * i.quantity,
              })),
              delivery_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              delivery_slot: deliverySlot || '6:00 AM - 8:00 AM',
              status: 'Scheduled',
              total_amount: orderAmount,
              is_paid: true,
            },
          ]);

          // Debit initial order from Supabase user wallet (if paying by wallet)
          const { data: profile } = await supabase
            .from('profiles')
            .select('wallet_balance')
            .eq('id', userId)
            .maybeSingle();

          const currentBal = Number(profile?.wallet_balance ?? 500);
          const isWalletPayment = paymentMethod === 'wallet';
          const newBal = isWalletPayment ? currentBal - orderAmount : currentBal;

          if (isWalletPayment) {
            await supabase.from('profiles').update({ wallet_balance: newBal }).eq('id', userId);
          }

          const paymentLabel =
            paymentMethod === 'upi'
              ? 'Simulated UPI Payment'
              : paymentMethod === 'card'
              ? 'Simulated Card Payment'
              : 'Wallet Debit';

          // Add transaction record
          await supabase.from('transactions').insert([
            {
              id: 'txn_' + Date.now(),
              user_id: userId,
              type: 'debit',
              amount: orderAmount,
              description: `Subscription activation (${paymentLabel}): ${planName || 'Wellness Plan'}`,
              status: 'Completed',
              balance_after: newBal,
            },
          ]);

          return res.status(201).json({
            success: true,
            message: 'Subscription created in Supabase database! Your fresh juices are scheduled.',
            data: mapSupabaseSub(createdSub),
            walletBalance: newBal,
            source: 'supabase',
          });
        }
      } catch (sbErr) {
        console.warn('⚠️ Supabase create subscription failed, falling back:', sbErr.message);
      }
    }

    // 2. MongoDB Mongoose Integration
    const subData = {
      user: userId,
      planName: planName || 'Custom Wellness Plan',
      items,
      frequency: frequency || 'Daily',
      deliverySlot: deliverySlot || '6:00 AM - 8:00 AM',
      startDate: startDate || new Date(),
      nextDeliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      monthlyTotal: Number(monthlyTotal),
      status: 'active',
      discountApplied: 10,
    };

    if (getDBStatus()) {
      const subscription = await Subscription.create(subData);

      await Order.create({
        user: userId,
        subscription: subscription._id,
        items: items.map((i) => ({
          juiceName: i.juiceName,
          bottleSize: i.bottleSize,
          quantity: i.quantity,
          price: i.unitPrice * i.quantity,
        })),
        deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        deliverySlot: subData.deliverySlot,
        status: 'Scheduled',
        totalAmount: orderAmount,
        isPaid: true,
      });

      const user = await User.findById(userId);
      if (user) {
        user.walletBalance = Math.max(0, user.walletBalance - orderAmount);
        await user.save();

        await Transaction.create({
          user: userId,
          type: 'debit',
          amount: orderAmount,
          description: `Subscription dispatch activation: ${subData.planName}`,
          balanceAfter: user.walletBalance,
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Subscription created successfully! Your fresh juices are scheduled.',
        data: subscription,
        source: 'mongodb',
      });
    }

    // 3. In-Memory Fallback
    const newSub = {
      _id: subId,
      ...subData,
      createdAt: new Date().toISOString(),
    };
    mockSubscriptions.unshift(newSub);

    const newOrder = {
      _id: orderId,
      orderId: 'JT-' + Math.floor(100000 + Math.random() * 900000),
      user: userId,
      subscription: newSub._id,
      items: items.map((i) => ({
        juiceName: i.juiceName,
        bottleSize: i.bottleSize,
        quantity: i.quantity,
        price: i.unitPrice * i.quantity,
      })),
      deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      deliverySlot: subData.deliverySlot,
      status: 'Scheduled',
      totalAmount: orderAmount,
      isPaid: true,
      createdAt: new Date().toISOString(),
    };
    mockOrders.unshift(newOrder);

    const mockUser = mockUsers.find((u) => u._id === userId || u.email === req.user.email);
    if (mockUser) {
      mockUser.walletBalance = Math.max(0, (mockUser.walletBalance || 500) - orderAmount);
      mockTransactions.unshift({
        _id: 'txn_' + Date.now(),
        transactionId: 'TXN-SUB-' + Math.floor(1000 + Math.random() * 9000),
        user: userId,
        type: 'debit',
        amount: orderAmount,
        description: `Subscription dispatch activation: ${subData.planName}`,
        status: 'Success',
        balanceAfter: mockUser.walletBalance,
        createdAt: new Date().toISOString(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Subscription created successfully (Demo Mode)! Your fresh juices are scheduled.',
      data: newSub,
      source: 'fallback_memory',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create subscription.', error: error.message });
  }
};

/**
 * @desc    Get all subscriptions for logged-in user
 * @route   GET /api/subscriptions/my
 * @access  Private
 */
export const getMySubscriptions = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, count: data.length, data: data.map(mapSupabaseSub), source: 'supabase' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase get subscriptions error:', err.message);
      }
    }

    // 2. MongoDB Check
    if (getDBStatus()) {
      const subs = await Subscription.find({ user: userId }).sort({ createdAt: -1 });
      return res.json({ success: true, count: subs.length, data: subs, source: 'mongodb' });
    }

    // 3. Mock Check
    const userSubs = mockSubscriptions.filter((s) => s.user === userId || String(s.user) === String(userId));
    res.json({ success: true, count: userSubs.length, data: userSubs, source: 'fallback_memory' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve subscriptions.' });
  }
};

/**
 * @desc    Update subscription status (pause, resume, cancel)
 * @route   PATCH /api/subscriptions/:id/status
 * @access  Private
 */
export const updateSubscriptionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'paused', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Must be active, paused, or cancelled.' });
    }

    // 1. Supabase Update
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('subscriptions')
          .update({ status })
          .eq('id', id)
          .select()
          .maybeSingle();

        if (!error && data) {
          return res.json({
            success: true,
            message: `Subscription is now ${status} (Supabase).`,
            data: mapSupabaseSub(data),
          });
        }
      } catch (err) {
        console.warn('⚠️ Supabase update subscription failed:', err.message);
      }
    }

    // 2. MongoDB Update
    if (getDBStatus()) {
      const sub = await Subscription.findById(id);
      if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

      if (String(sub.user) !== String(req.user._id) && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized to modify this subscription.' });
      }

      sub.status = status;
      await sub.save();
      return res.json({ success: true, message: `Subscription is now ${status}.`, data: sub });
    }

    // 3. Mock Update
    const sub = mockSubscriptions.find((s) => s._id === id || s.id === id);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

    sub.status = status;
    res.json({ success: true, message: `Subscription is now ${status}.`, data: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update subscription status.' });
  }
};

/**
 * @desc    Get all subscriptions (Admin only)
 * @route   GET /api/subscriptions
 * @access  Private (Admin only)
 */
export const getAllSubscriptions = async (req, res) => {
  try {
    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('subscriptions')
          .select('*, profiles(name, email)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped = data.map((row) => ({
            ...mapSupabaseSub(row),
            user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
          }));
          return res.json({ success: true, count: mapped.length, data: mapped, source: 'supabase' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase all subscriptions error:', err.message);
      }
    }

    // 2. MongoDB Check
    if (getDBStatus()) {
      const all = await Subscription.find().populate('user', 'name email').sort({ createdAt: -1 });
      return res.json({ success: true, count: all.length, data: all, source: 'mongodb' });
    }

    // 3. Mock Check
    res.json({ success: true, count: mockSubscriptions.length, data: mockSubscriptions, source: 'fallback_memory' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all subscriptions.' });
  }
};
