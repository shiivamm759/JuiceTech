import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sparkles,
  ShoppingBag,
  Truck,
  Wallet,
  Clock,
  Plus,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { mapSubscriptionRow, mapOrderRow } from '../utils/supabaseMappers';
import Sidebar from '../components/layout/Sidebar';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * UNIT II, V & VI: CUSTOMER DASHBOARD
 * Consolidates server state for subscriptions, orders, and wallet using React Query.
 */
export const Dashboard = () => {
  const { user } = useAuth();

  // 1. Fetch user subscriptions with Supabase fallback
  const { data: subscriptions = [], isLoading: subsLoading } = useQuery({
    queryKey: ['subscriptions', 'my'],
    queryFn: async () => {
      // 1. Try Express API
      try {
        const res = await api.get('/subscriptions/my');
        if (res.data && res.data.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch (err) {
        console.warn('Dashboard API subscriptions notice, using Supabase fallback:', err.message);
      }

      // 2. Direct Supabase Fallback
      if (supabase && (user?.id || user?._id)) {
        try {
          const { data, error } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', user.id || user._id)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return data.map(mapSubscriptionRow);
          }
        } catch {}
      }

      return [];
    },
  });

  // 2. Fetch user orders with Supabase fallback
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', 'my'],
    queryFn: async () => {
      // 1. Try Express API
      try {
        const res = await api.get('/orders/my');
        if (res.data && res.data.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch (err) {
        console.warn('Dashboard API orders notice, using Supabase fallback:', err.message);
      }

      // 2. Direct Supabase Fallback
      if (supabase && (user?.id || user?._id)) {
        try {
          const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('user_id', user.id || user._id)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return data.map((row) => mapOrderRow(row));
          }
        } catch {}
      }

      return [];
    },
  });

  // 3. Fetch user wallet info with Supabase fallback
  const { data: walletData, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      // 1. Try Express API
      try {
        const res = await api.get('/wallet');
        if (res.data && res.data.success && res.data.data) {
          return res.data.data;
        }
      } catch (err) {
        console.warn('Dashboard API wallet notice, using Supabase fallback:', err.message);
      }

      // 2. Direct Supabase Fallback
      if (supabase && (user?.id || user?._id)) {
        try {
          const userId = user.id || user._id;
          const { data: profile } = await supabase
            .from('profiles')
            .select('wallet_balance')
            .eq('id', userId)
            .maybeSingle();

          return {
            balance: profile ? Number(profile.wallet_balance) : (user.walletBalance ?? 500),
          };
        } catch {}
      }

      return {
        balance: user?.walletBalance ?? 500,
      };
    },
  });

  const activeSubscriptions = subscriptions.filter((s) => s.status === 'active');
  const upcomingDeliveries = orders.filter((o) => o.status === 'Scheduled' || o.status === 'Out for Delivery');

  const isLoading = subsLoading || ordersLoading || walletLoading;

  const currentHour = new Date().getHours();
  const greeting =
    currentHour >= 5 && currentHour < 12
      ? 'Good Morning'
      : currentHour >= 12 && currentHour < 17
      ? 'Good Afternoon'
      : currentHour >= 17 && currentHour < 22
      ? 'Good Evening'
      : 'Good Night';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Main Dashboard Content */}
        <main className="flex-1 w-full space-y-8">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-brand-600 via-emerald-600 to-citrus-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-brand-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Subscriber Dashboard
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {greeting}, {user?.name || 'Subscriber'}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-lg">
                Your cold-pressed juices are extracted fresh and delivered each morning according to your active schedule.
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end gap-3 flex-shrink-0">
              <Link to="/planner">
                <Button size="md" variant="white" className="font-bold" icon={Plus}>
                  Build New Plan
                </Button>
              </Link>
            </div>
          </div>

          {isLoading ? (
            <LoadingSpinner message="Loading your dashboard and active plans..." />
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Link to="/subscriptions" className="group block">
                  <Card
                    padding="sm"
                    className="space-y-2 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-brand-200 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold transition-transform duration-300 group-hover:scale-110">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Active Plans</span>
                      <h3 className="text-2xl font-black text-slate-900 group-hover:text-brand-700 transition-colors">
                        {activeSubscriptions.length}
                      </h3>
                    </div>
                  </Card>
                </Link>

                <Link to="/orders" className="group block">
                  <Card
                    padding="sm"
                    className="space-y-2 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-brand-200 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center font-bold transition-transform duration-300 group-hover:scale-110">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Upcoming Drops</span>
                      <h3 className="text-2xl font-black text-slate-900 group-hover:text-brand-700 transition-colors">
                        {upcomingDeliveries.length}
                      </h3>
                    </div>
                  </Card>
                </Link>

                <Link to="/orders" className="group block">
                  <Card
                    padding="sm"
                    className="space-y-2 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-brand-200 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold transition-transform duration-300 group-hover:scale-110">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Total Delivered</span>
                      <h3 className="text-2xl font-black text-slate-900 group-hover:text-brand-700 transition-colors">
                        {orders.length}
                      </h3>
                    </div>
                  </Card>
                </Link>

                <Link to="/wallet" className="group block">
                  <Card
                    padding="sm"
                    className="space-y-2 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-amber-200 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold transition-transform duration-300 group-hover:scale-110">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Wallet Balance</span>
                      <h3 className="text-2xl font-black text-slate-900 group-hover:text-brand-700 transition-colors">
                        ₹{walletData?.balance ?? user?.walletBalance ?? 0}
                      </h3>
                    </div>
                  </Card>
                </Link>
              </div>

              {/* ACTIVE SUBSCRIPTION OVERVIEW */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Your Active Subscriptions</h2>
                    <p className="text-xs text-slate-400">Recurring fresh juice schedules and pause controls</p>
                  </div>
                  <Link to="/subscriptions" className="text-xs font-semibold text-brand-600 hover:underline">
                    View All Plans →
                  </Link>
                </div>

                {subscriptions.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 space-y-2">
                    <p className="text-sm">You do not have any active subscriptions right now.</p>
                    <Link to="/planner">
                      <Button variant="outline" size="sm" icon={Plus}>
                        Create Your First Plan
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {subscriptions.slice(0, 2).map((sub) => (
                      <div
                        key={sub._id}
                        className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 text-sm">{sub.planName}</h3>
                            <Badge
                              variant={
                                sub.status === 'active'
                                  ? 'brand'
                                  : sub.status === 'paused'
                                  ? 'amber'
                                  : 'rose'
                              }
                            >
                              {sub.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">
                            {sub.items?.map((i) => `${i.quantity}x ${i.juiceName} (${i.bottleSize})`).join(', ')}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-slate-400">
                            <span>Frequency: <strong className="text-slate-700">{sub.frequency}</strong></span>
                            <span>Slot: <strong className="text-slate-700">{sub.deliverySlot}</strong></span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-200">
                          <div>
                            <span className="text-xs text-slate-400 block text-right">Plan Rate</span>
                            <span className="text-lg font-extrabold text-slate-900">
                              ₹{sub.monthlyTotal} <span className="text-[10px] text-slate-400">/mo</span>
                            </span>
                          </div>
                          <Link to="/subscriptions">
                            <Button variant="outline" size="sm">
                              Manage
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RECENT ORDERS / DELIVERIES */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Recent Deliveries</h2>
                    <p className="text-xs text-slate-400">Delivery status and dispatch timestamps</p>
                  </div>
                  <Link to="/orders" className="text-xs font-semibold text-brand-600 hover:underline">
                    All Orders →
                  </Link>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No delivery orders logged yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                          <th className="pb-3 font-semibold">Order ID</th>
                          <th className="pb-3 font-semibold">Blends</th>
                          <th className="pb-3 font-semibold">Delivery Date</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {orders.slice(0, 4).map((order) => (
                          <tr key={order._id} className="hover:bg-slate-50/50">
                            <td className="py-3 font-bold text-slate-800">{order.orderId}</td>
                            <td className="py-3 text-slate-600 max-w-[200px] truncate">
                              {order.items?.map((i) => i.juiceName).join(', ')}
                            </td>
                            <td className="py-3 text-slate-500">
                              {new Date(order.deliveryDate).toLocaleDateString()}
                            </td>
                            <td className="py-3">
                              <Badge
                                variant={
                                  order.status === 'Delivered'
                                    ? 'brand'
                                    : order.status === 'Out for Delivery'
                                    ? 'citrus'
                                    : 'blue'
                                }
                              >
                                {order.status}
                              </Badge>
                            </td>
                            <td className="py-3 text-right font-bold text-slate-900">
                              ₹{order.totalAmount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
