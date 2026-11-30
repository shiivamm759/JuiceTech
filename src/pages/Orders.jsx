import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, Truck, CheckCircle2, AlertCircle, ShoppingBag, MapPin } from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import Badge from '../common/Badge';
import LoadingSpinner from '../common/LoadingSpinner';
import Alert from '../common/Alert';

/**
 * UNIT V & VI: ORDER TRACKING & HISTORY
 * Displays customer order shipments, timestamps, and delivery address verification.
 */
export const Orders = () => {
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState('All');

  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: ['orders', 'my'],
    queryFn: async () => {
      // 1. Try Express API
      try {
        const res = await api.get('/orders/my');
        if (res.data && res.data.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch (err) {
        console.warn('API get orders notice, using direct Supabase fallback:', err.message);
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
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
              orderId: 'JT-' + (row.id.length > 6 ? row.id.slice(-6).toUpperCase() : row.id.toUpperCase()),
              user: row.user_id,
              subscription: row.subscription_id,
              items: row.items || [],
              deliveryDate: row.delivery_date,
              deliverySlot: row.delivery_slot,
              status: row.status,
              totalAmount: Number(row.total_amount),
              isPaid: Boolean(row.is_paid),
              deliveryAddress: row.delivery_address || {},
              createdAt: row.created_at,
            }));
          }
        } catch (sbErr) {
          console.warn('Direct Supabase get orders error:', sbErr.message);
        }
      }

      return [];
    },
  });

  const filteredOrders = orders.filter(
    (o) => filterStatus === 'All' || o.status === filterStatus
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <Sidebar />

        <main className="flex-1 w-full space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-citrus-600">
              Delivery Logistics
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Order & Delivery History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Track your daily morning cold-pressed juice dispatches and invoice receipts.
            </p>
          </div>

          {/* Filter Status Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', 'Scheduled', 'Out for Delivery', 'Delivered'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filterStatus === status
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {isLoading ? (
            <LoadingSpinner message="Fetching delivery orders..." />
          ) : isError ? (
            <Alert type="error" message="Unable to load order history from backend." />
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 p-8 space-y-3">
              <Clock className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No orders found</h3>
              <p className="text-xs text-slate-400">
                Deliveries are automatically generated from your active subscription plans.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {order.orderId}
                        </span>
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
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Scheduled for: {new Date(order.deliveryDate).toLocaleDateString()} • {order.deliverySlot}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Total Billed</span>
                      <span className="text-xl font-black text-slate-900">₹{order.totalAmount}</span>
                    </div>
                  </div>

                  {/* Items in order */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between"
                      >
                        <span className="font-semibold text-slate-800">
                          {item.quantity}x {item.juiceName} ({item.bottleSize})
                        </span>
                        <span className="font-bold text-slate-700">₹{item.price}</span>
                      </div>
                    ))}
                  </div>

                  {order.deliveryAddress && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        Drop address: {order.deliveryAddress.street || 'Campus Hostel'}, {order.deliveryAddress.city || 'Phagwara'}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Orders;
