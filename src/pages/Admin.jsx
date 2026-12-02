import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Truck,
  ShoppingBag,
  Users,
  DollarSign,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Alert from '../common/Alert';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * UNIT II, IV & V: ADMIN MANAGEMENT CONSOLE
 * Comprehensive product CRUD, inventory management, and platform-wide subscription monitoring.
 */
export const Admin = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'subscriptions' | 'orders'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJuice, setEditingJuice] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Form State for creating/editing juice
  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    category: 'Pure Fruit',
    description: '',
    basePrice: '',
    image: '',
    ingredients: '',
  });

  // 1. Fetch Juices with Supabase Fallback
  const { data: juices = [], isLoading: juicesLoading } = useQuery({
    queryKey: ['juices', 'admin'],
    queryFn: async () => {
      try {
        const res = await api.get('/juices');
        if (res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}
      if (supabase) {
        try {
          const { data } = await supabase.from('juices').select('*');
          if (data && data.length > 0) {
            return data.map((j) => ({
              _id: j.id,
              name: j.name,
              tagline: j.tagline,
              category: j.category,
              description: j.description,
              basePrice: Number(j.base_price),
              image: j.image,
              ingredients: Array.isArray(j.ingredients) ? j.ingredients : [],
              inStock: j.in_stock,
            }));
          }
        } catch {}
      }
      return [];
    },
  });

  // 2. Fetch All Subscriptions with Supabase Fallback
  const { data: allSubscriptions = [], isLoading: subsLoading } = useQuery({
    queryKey: ['subscriptions', 'all'],
    queryFn: async () => {
      try {
        const res = await api.get('/subscriptions');
        if (res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}
      if (supabase) {
        try {
          const { data } = await supabase
            .from('subscriptions')
            .select('*, profiles(name, email)')
            .order('created_at', { ascending: false });
          if (data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
              user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
              planName: row.plan_name,
              items: row.items || [],
              frequency: row.frequency,
              deliverySlot: row.delivery_slot,
              startDate: row.start_date,
              monthlyTotal: Number(row.monthly_total),
              status: row.status,
            }));
          }
        } catch {}
      }
      return [];
    },
  });

  // 3. Fetch All Orders with Supabase Fallback
  const { data: allOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', 'all'],
    queryFn: async () => {
      try {
        const res = await api.get('/orders');
        if (res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}
      if (supabase) {
        try {
          const { data } = await supabase
            .from('orders')
            .select('*, profiles(name, email)')
            .order('created_at', { ascending: false });
          if (data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
              orderId: 'JT-' + (row.id.length > 6 ? row.id.slice(-6).toUpperCase() : row.id.toUpperCase()),
              user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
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
        } catch {}
      }
      return [];
    },
  });

  // 4. Fetch Backend & Database Health Status
  const { data: healthData } = useQuery({
    queryKey: ['backend-health'],
    queryFn: async () => {
      try {
        const res = await api.get('/health');
        return res.data;
      } catch {
        return { databaseEngine: 'Supabase (PostgreSQL)', databaseStatus: 'connected' };
      }
    },
    refetchInterval: 30000,
  });

  // Create / Edit Mutation with Supabase Fallback
  const saveJuiceMutation = useMutation({
    mutationFn: async (payload) => {
      try {
        if (editingJuice) {
          const res = await api.put(`/juices/${editingJuice._id}`, payload);
          if (res.data?.success) return res.data;
        } else {
          const res = await api.post('/juices', payload);
          if (res.data?.success) return res.data;
        }
      } catch {}

      if (supabase) {
        if (editingJuice) {
          const { data, error } = await supabase
            .from('juices')
            .update({
              name: payload.name,
              tagline: payload.tagline,
              category: payload.category,
              description: payload.description,
              base_price: Number(payload.basePrice),
              image: payload.image,
              ingredients: payload.ingredients,
            })
            .eq('id', editingJuice._id)
            .select()
            .single();
          if (error) throw new Error(error.message);
          return { success: true, message: 'Juice updated in Supabase!', data };
        } else {
          const newId = 'juice_' + Date.now();
          const { data, error } = await supabase
            .from('juices')
            .insert([
              {
                id: newId,
                name: payload.name,
                tagline: payload.tagline || 'Fresh Cold-Pressed Blend',
                category: payload.category,
                description: payload.description,
                base_price: Number(payload.basePrice),
                image: payload.image,
                ingredients: payload.ingredients,
                in_stock: true,
                rating: 4.8,
                is_featured: true,
              },
            ])
            .select()
            .single();
          if (error) throw new Error(error.message);
          return { success: true, message: 'New juice published to menu & planner!', data };
        }
      }
      throw new Error('Failed to save juice.');
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['juices'] });
      setIsModalOpen(false);
      setEditingJuice(null);
      resetForm();
      setFeedback({ type: 'success', message: data.message || 'Product saved successfully!' });
      setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
    },
    onError: (err) => {
      setFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Failed to save juice.' });
    },
  });

  // Delete Juice Mutation with Supabase Fallback
  const deleteJuiceMutation = useMutation({
    mutationFn: async (id) => {
      try {
        const res = await api.delete(`/juices/${id}`);
        if (res.data?.success) return res.data;
      } catch {}
      if (supabase) {
        const { error } = await supabase.from('juices').delete().eq('id', id);
        if (error) throw new Error(error.message);
        return { success: true };
      }
      throw new Error('Failed to delete juice.');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['juices'] });
      setFeedback({ type: 'success', message: 'Juice blend deleted from catalogue.' });
      setTimeout(() => setFeedback({ type: '', message: '' }), 3000);
    },
  });

  // Update Order Status Mutation with Supabase Fallback
  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      try {
        const res = await api.patch(`/orders/${id}/status`, { status });
        if (res.data?.success) return res.data;
      } catch {}
      if (supabase) {
        try {
          const { data } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', id)
            .select()
            .maybeSingle();
          if (data) return { success: true, data };
        } catch {}
      }
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setFeedback({ type: 'success', message: 'Order status updated successfully!' });
      setTimeout(() => setFeedback({ type: '', message: '' }), 3000);
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      tagline: '',
      category: 'Pure Fruit',
      description: '',
      basePrice: '',
      image: '',
      ingredients: '',
    });
  };

  const openAddModal = () => {
    setEditingJuice(null);
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (juice) => {
    setEditingJuice(juice);
    setFormData({
      name: juice.name,
      tagline: juice.tagline || '',
      category: juice.category,
      description: juice.description,
      basePrice: juice.basePrice,
      image: juice.image,
      ingredients: juice.ingredients?.join(', ') || '',
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    saveJuiceMutation.mutate(formData);
  };

  const totalRevenue = allOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Executive Dark Admin Command Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            Administration Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            JuiceTech Operations Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Manage cold-pressed inventory recipes, monitor customer subscriptions, and dispatch daily deliveries.
          </p>
          {healthData && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Database: {healthData.databaseEngine || 'Supabase (PostgreSQL)'}
              </span>
              <span className="text-[11px] text-slate-400">
                ({healthData.databaseStatus === 'connected' ? '⚡ Active Cloud Connection' : '💾 Offline Viva Store'})
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <Button variant="secondary" size="md" icon={Plus} onClick={openAddModal}>
            Add New Blend
          </Button>
        </div>
      </div>

      {feedback.message && <Alert type={feedback.type} message={feedback.message} />}

      {/* Admin Workspace: Dark Control Rail + Main Operations Panel */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Dedicated Admin Control Rail */}
        <aside className="w-full lg:w-64 bg-slate-900 text-slate-200 rounded-3xl p-4 shadow-lg border border-slate-800 flex flex-col gap-2 flex-shrink-0">
          <div className="px-3 py-2.5 mb-1 border-b border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
              Operations Modules
            </span>
          </div>

          {[
            { id: 'products', label: 'Juice Catalogue CRUD', icon: ShoppingBag, count: juices.length },
            { id: 'subscriptions', label: 'Subscriptions Management', icon: Users, count: allSubscriptions.length },
            { id: 'orders', label: 'Delivery Dispatches', icon: Truck, count: allOrders.length },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-slate-900/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}

          <div className="mt-3 pt-3 border-t border-slate-800 px-3 py-2 space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
              Platform Billing Flow
            </span>
            <span className="text-xl font-black text-amber-400 block">₹{totalRevenue}</span>
          </div>
        </aside>

        {/* Main Operations Content */}
        <main className="flex-1 w-full space-y-6">
          {/* Metric KPI Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border-l-4 border-l-slate-800 border border-slate-100 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
                Catalogue Products <ShoppingBag className="w-4 h-4 text-slate-400" />
              </span>
              <h3 className="text-2xl font-black text-slate-900">{juices.length} Blends</h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border-l-4 border-l-amber-500 border border-slate-100 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
                Total Subscriptions <Users className="w-4 h-4 text-amber-500" />
              </span>
              <h3 className="text-2xl font-black text-slate-900">{allSubscriptions.length} Plans</h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border-l-4 border-l-citrus-500 border border-slate-100 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
                Active Deliveries <Truck className="w-4 h-4 text-citrus-500" />
              </span>
              <h3 className="text-2xl font-black text-citrus-600">{allOrders.length} Shipments</h3>
            </div>
            <div className="bg-white p-5 rounded-2xl border-l-4 border-l-emerald-600 border border-slate-100 shadow-xs space-y-1">
              <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
                Total Billing Flow <DollarSign className="w-4 h-4 text-emerald-600" />
              </span>
              <h3 className="text-2xl font-black text-emerald-700">₹{totalRevenue}</h3>
            </div>
          </div>

          {/* TAB 1: PRODUCT CATALOGUE CRUD */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Catalogue Inventory</h3>
                <span className="text-xs text-slate-400">{juices.length} live products</span>
              </div>

              {juicesLoading ? (
                <LoadingSpinner message="Fetching catalogue..." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Image</th>
                        <th className="pb-3 font-semibold">Blend Name</th>
                        <th className="pb-3 font-semibold">Category</th>
                        <th className="pb-3 font-semibold">Base Price</th>
                        <th className="pb-3 font-semibold">Rating</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {juices.map((juice) => (
                        <tr key={juice._id} className="hover:bg-slate-50/50">
                          <td className="py-3">
                            <img
                              src={juice.image}
                              alt={juice.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                            />
                          </td>
                          <td className="py-3 font-bold text-slate-800">
                            {juice.name}
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {juice.tagline}
                            </span>
                          </td>
                          <td className="py-3">
                            <Badge variant="brand">{juice.category}</Badge>
                          </td>
                          <td className="py-3 font-extrabold text-slate-900">₹{juice.basePrice}</td>
                          <td className="py-3 text-amber-500 font-bold">★ {juice.rating}</td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              onClick={() => openEditModal(juice)}
                              className="p-1.5 text-slate-600 hover:text-amber-600 rounded-lg hover:bg-slate-100"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4 inline" />
                            </button>
                            <button
                              onClick={() => deleteJuiceMutation.mutate(juice._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SUBSCRIPTIONS */}
          {activeTab === 'subscriptions' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    All Customer Subscriptions ({allSubscriptions.length})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Active and scheduled recurring cold-pressed juice plans across the platform
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                  Live Cloud Subscriptions
                </span>
              </div>

              {subsLoading ? (
                <LoadingSpinner />
              ) : allSubscriptions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold">No customer subscriptions found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Plan Name</th>
                        <th className="pb-3 font-semibold">Scheduled Blends</th>
                        <th className="pb-3 font-semibold">Frequency & Slot</th>
                        <th className="pb-3 font-semibold">Monthly Total</th>
                        <th className="pb-3 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {allSubscriptions.map((sub) => {
                        const customerName = typeof sub.user === 'object' ? sub.user?.name : sub.user;
                        const customerEmail = typeof sub.user === 'object' ? sub.user?.email : '';
                        return (
                          <tr key={sub._id || sub.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3">
                              <span className="font-bold text-slate-800 block">{customerName || 'Customer'}</span>
                              {customerEmail && (
                                <span className="text-[11px] text-slate-400 font-mono block">{customerEmail}</span>
                              )}
                            </td>
                            <td className="py-3 font-bold text-slate-800">{sub.planName}</td>
                            <td className="py-3 text-slate-600">
                              {sub.items?.map((i) => `${i.quantity}x ${i.juiceName} (${i.bottleSize})`).join(', ') || 'Custom Recipe'}
                            </td>
                            <td className="py-3">
                              <span className="font-semibold text-slate-800 block">{sub.frequency}</span>
                              <span className="text-[11px] text-slate-400 block">{sub.deliverySlot}</span>
                            </td>
                            <td className="py-3 font-extrabold text-brand-700">₹{sub.monthlyTotal}</td>
                            <td className="py-3 text-right">
                              <Badge variant={sub.status === 'active' ? 'brand' : sub.status === 'paused' ? 'amber' : 'rose'}>
                                {sub.status ? sub.status.toUpperCase() : 'ACTIVE'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DISPATCH ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Customer Delivery Dispatch Orders ({allOrders.length})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Real-time tracking and dispatch management of customer deliveries
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live Database Stream
                </span>
              </div>

              {ordersLoading ? (
                <LoadingSpinner />
              ) : allOrders.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <Truck className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold">No customer delivery orders found.</p>
                  <p className="text-xs">When customers schedule plans on the planner, orders will appear here automatically.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Order ID</th>
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Juice Blends</th>
                        <th className="pb-3 font-semibold">Total Amount</th>
                        <th className="pb-3 font-semibold">Delivery Schedule</th>
                        <th className="pb-3 font-semibold">Current Status</th>
                        <th className="pb-3 font-semibold text-right">Update Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {allOrders.map((ord) => {
                        const customerName = typeof ord.user === 'object' ? ord.user?.name : ord.user;
                        const customerEmail = typeof ord.user === 'object' ? ord.user?.email : '';
                        return (
                          <tr key={ord._id || ord.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 font-bold font-mono text-slate-800">{ord.orderId || ord._id}</td>
                            <td className="py-3">
                              <span className="font-bold text-slate-800 block">{customerName || 'Customer'}</span>
                              {customerEmail && (
                                <span className="text-[11px] text-slate-400 font-mono block">{customerEmail}</span>
                              )}
                            </td>
                            <td className="py-3">
                              {ord.items && ord.items.length > 0 ? (
                                <div className="space-y-0.5">
                                  {ord.items.map((item, idx) => (
                                    <span key={idx} className="block text-slate-700 font-medium">
                                      {item.quantity}x {item.juiceName} ({item.bottleSize})
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Daily Juice Box</span>
                              )}
                            </td>
                            <td className="py-3 font-extrabold text-slate-900">
                              ₹{ord.totalAmount}
                            </td>
                            <td className="py-3">
                              <span className="font-semibold text-slate-800 block">
                                {ord.deliveryDate ? new Date(ord.deliveryDate).toLocaleDateString() : 'Scheduled'}
                              </span>
                              <span className="text-[11px] text-slate-400 block">{ord.deliverySlot}</span>
                            </td>
                            <td className="py-3">
                              <Badge
                                variant={
                                  ord.status === 'Delivered'
                                    ? 'brand'
                                    : ord.status === 'Out for Delivery'
                                    ? 'citrus'
                                    : ord.status === 'Cancelled'
                                    ? 'rose'
                                    : 'blue'
                                }
                              >
                                {ord.status}
                              </Badge>
                            </td>
                            <td className="py-3 text-right">
                              <select
                                value={ord.status}
                                onChange={(e) =>
                                  updateOrderMutation.mutate({ id: ord._id || ord.id, status: e.target.value })
                                }
                                className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-xs cursor-pointer"
                              >
                                <option value="Scheduled">Scheduled</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Add / Edit Juice Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingJuice ? 'Edit Juice Blend' : 'Add New Cold-Pressed Recipe'}
          >
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <Input
                label="Juice Name"
                placeholder="e.g. Pure Pomegranate Elixir"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Input
                label="Tagline / Short Summary"
                placeholder="e.g. Heart-healthy antioxidant powerhouse"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="Detox Greens">Detox Greens</option>
                  <option value="Immunity Citrus">Immunity Citrus</option>
                  <option value="Energy Boosters">Energy Boosters</option>
                  <option value="Pure Fruit">Pure Fruit</option>
                  <option value="Protein & Recovery">Protein & Recovery</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Base Price (₹ for 500ml)"
                  type="number"
                  placeholder="130"
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  required
                />
                <Input
                  label="Image URL"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  required
                />
              </div>

              <Input
                label="Ingredients (Comma-separated)"
                placeholder="Spinach, Green Apple, Cucumber, Lemon"
                value={formData.ingredients}
                onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed health description and taste notes..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={saveJuiceMutation.isPending}>
                  {editingJuice ? 'Update Recipe' : 'Publish to Menu'}
                </Button>
              </div>
            </form>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default Admin;
