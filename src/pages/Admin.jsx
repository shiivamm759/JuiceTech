import React, { useState, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  Truck,
  Users,
  RefreshCw,
  IndianRupee,
  Activity,
  LayoutGrid,
  Sparkles,
  ExternalLink,
  LogOut,
  Search,
  CupSoda,
  MessageSquare,
  Star,
  Send,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Alert from '../common/Alert';
import LoadingSpinner from '../common/LoadingSpinner';
import ThemeToggle from '../components/common/ThemeToggle';
import { parseReplyHistory, appendReplyHistory } from '../utils/helpdeskHistory';

/**
 * UNIT II, IV & V: ADMIN CONTROL CENTER
 * Dedicated Role-Based Admin Workspace for operations, deliveries, subscriptions, menu CRUD, and users.
 */
export const Admin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'orders' | 'subscriptions' | 'products' | 'users'
  const tabsRef = useRef(null);

  const navigateToTab = (tab) => {
    setActiveTab(tab);
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [pendingStatuses, setPendingStatuses] = useState({});
  const [helpdeskSubTab, setHelpdeskSubTab] = useState('tickets'); // 'tickets' | 'feedback'
  const [ticketReplies, setTicketReplies] = useState({});
  const [ticketStatusDrafts, setTicketStatusDrafts] = useState({});
  const [repliedTicketId, setRepliedTicketId] = useState(null);
  const [feedbackNotes, setFeedbackNotes] = useState({});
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

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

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
              orderId: 'DEL-' + (row.id.length > 4 ? row.id.slice(-4).toUpperCase() : row.id.toUpperCase()),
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

  // 4. Fetch All Registered Users (Profiles) from Supabase
  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: async () => {
      if (supabase) {
        try {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });
          if (data) {
            return data.map((u) => ({
              _id: u.id,
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role || 'customer',
              phone: u.phone || '',
              walletBalance: Number(u.wallet_balance || 0),
              createdAt: u.created_at,
            }));
          }
        } catch {}
      }
      return [];
    },
  });

  // 5. Fetch All Customer Support Tickets
  const { data: allTickets = [], isLoading: ticketsLoading } = useQuery({
    queryKey: ['helpdesk', 'tickets', 'all'],
    queryFn: async () => {
      try {
        const res = await api.get('/helpdesk/tickets');
        if (res.data?.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('helpdesk_tickets')
            .select('*, profiles(name, email)')
            .order('created_at', { ascending: false });
          if (!error && data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
              user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
              userId: row.user_id,
              subject: row.subject,
              category: row.category,
              message: row.message,
              status: row.status,
              adminReply: row.admin_reply || '',
              repliedAt: row.replied_at,
              createdAt: row.created_at,
            }));
          }
        } catch {}
      }
      try {
        return JSON.parse(localStorage.getItem('juicetech_helpdesk_tickets') || '[]');
      } catch {
        return [];
      }
    },
  });

  // 6. Fetch All Customer Feedback
  const { data: allFeedback = [], isLoading: feedbackLoading } = useQuery({
    queryKey: ['helpdesk', 'feedback', 'all'],
    queryFn: async () => {
      try {
        const res = await api.get('/helpdesk/feedback');
        if (res.data?.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('feedback')
            .select('*, profiles(name, email)')
            .order('created_at', { ascending: false });
          if (!error && data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
              user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
              userId: row.user_id,
              rating: Number(row.rating),
              category: row.category,
              comment: row.comment,
              adminNote: row.admin_note || '',
              createdAt: row.created_at,
            }));
          }
        } catch {}
      }
      try {
        return JSON.parse(localStorage.getItem('juicetech_helpdesk_feedback') || '[]');
      } catch {
        return [];
      }
    },
  });

  // Reply to Support Ticket Mutation
  const replyTicketMutation = useMutation({
    mutationFn: async ({ id, adminReply, status }) => {
      try {
        const res = await api.patch(`/helpdesk/tickets/${id}/reply`, { adminReply, status });
        if (res.data?.success) return res.data;
      } catch {}
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('helpdesk_tickets')
            .update({
              admin_reply: adminReply,
              status,
              replied_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .maybeSingle();
          if (!error && data) return { success: true, data };
        } catch {}
      }
      try {
        const local = JSON.parse(localStorage.getItem('juicetech_helpdesk_tickets') || '[]');
        const updated = local.map((t) =>
          t.id === id || t._id === id
            ? { ...t, adminReply, status, repliedAt: new Date().toISOString() }
            : t
        );
        localStorage.setItem('juicetech_helpdesk_tickets', JSON.stringify(updated));
      } catch {}
      return { success: true };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk', 'tickets'] });
      setTicketReplies((prev) => ({ ...prev, [variables.id]: '' }));
      setRepliedTicketId(variables.id);
      setFeedback({ type: 'success', message: 'Reply added to ticket history!' });
      setTimeout(() => {
        setRepliedTicketId(null);
        setFeedback({ type: '', message: '' });
      }, 3000);
    },
  });

  // Respond to Customer Feedback Mutation
  const replyFeedbackMutation = useMutation({
    mutationFn: async ({ id, adminNote }) => {
      try {
        const res = await api.patch(`/helpdesk/feedback/${id}/reply`, { adminNote });
        if (res.data?.success) return res.data;
      } catch {}
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('feedback')
            .update({ admin_note: adminNote })
            .eq('id', id)
            .select()
            .maybeSingle();
          if (!error && data) return { success: true, data };
        } catch {}
      }
      try {
        const local = JSON.parse(localStorage.getItem('juicetech_helpdesk_feedback') || '[]');
        const updated = local.map((f) => (f.id === id || f._id === id ? { ...f, adminNote } : f));
        localStorage.setItem('juicetech_helpdesk_feedback', JSON.stringify(updated));
      } catch {}
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk', 'feedback'] });
      setFeedback({ type: 'success', message: 'Feedback response saved!' });
      setTimeout(() => setFeedback({ type: '', message: '' }), 3000);
    },
  });

  // Create / Edit Juice Mutation with Supabase Fallback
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
        const ingredientsArr = Array.isArray(payload.ingredients)
          ? payload.ingredients
          : String(payload.ingredients || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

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
              ingredients: ingredientsArr,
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
                ingredients: ingredientsArr,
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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setPendingStatuses((prev) => {
        const copy = { ...prev };
        delete copy[variables.id];
        return copy;
      });
      setFeedback({ type: 'success', message: `Order updated to "${variables.status}"!` });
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

  // Derived Real-Time Metrics
  const customerCount = allUsers.filter((u) => u.role !== 'admin').length;
  const adminCount = allUsers.filter((u) => u.role === 'admin').length;
  const totalWalletPool = allUsers.reduce((sum, u) => sum + (u.walletBalance || 0), 0);

  const activeSubs = allSubscriptions.filter((s) => s.status === 'active');
  const pausedSubs = allSubscriptions.filter((s) => s.status === 'paused');
  const cancelledSubs = allSubscriptions.filter((s) => s.status === 'cancelled');
  const activePlanValue = activeSubs.reduce((sum, s) => sum + (s.monthlyTotal || 0), 0);

  const deliveredOrdersCount = allOrders.filter((o) => o.status === 'Delivered').length;
  const pendingOrdersCount = allOrders.filter(
    (o) => o.status === 'Scheduled' || o.status === 'Out for Delivery'
  ).length;
  const cancelledOrdersCount = allOrders.filter((o) => o.status === 'Cancelled').length;
  const totalOrdersCount = allOrders.length || 1;
  const totalSubsCount = allSubscriptions.length || 1;

  // Filtered Orders for Search & Status Dropdown
  const filteredOrders = useMemo(() => {
    return allOrders.filter((ord) => {
      const matchesStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
      const q = orderSearch.toLowerCase().trim();
      if (!q) return matchesStatus;
      const cName = (typeof ord.user === 'object' ? ord.user?.name : ord.user || '').toLowerCase();
      const cEmail = (typeof ord.user === 'object' ? ord.user?.email : '').toLowerCase();
      const itemsText = (ord.items || []).map((i) => i.juiceName).join(' ').toLowerCase();
      const ordIdText = (ord.orderId || ord._id || '').toLowerCase();
      return (
        matchesStatus &&
        (cName.includes(q) || cEmail.includes(q) || itemsText.includes(q) || ordIdText.includes(q))
      );
    });
  }, [allOrders, orderSearch, orderStatusFilter]);

  const getInitials = (name) => {
    if (!name) return 'CU';
    const parts = name.trim().split(' ');
    return parts.length > 1
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();
  };

  const renderOrdersTable = () => (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-base font-extrabold text-slate-900">
          Customer Orders & Deliveries ({filteredOrders.length})
        </h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search customer or juice..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 w-52"
            />
          </div>
          <select
            value={orderStatusFilter}
            onChange={(e) => setOrderStatusFilter(e.target.value)}
            className="text-xs font-medium bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {ordersLoading ? (
        <LoadingSpinner message="Loading customer orders..." />
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-slate-400 space-y-2">
          <Truck className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold">No customer orders match your filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                <th className="pb-3 font-bold">Order ID</th>
                <th className="pb-3 font-bold">Customer</th>
                <th className="pb-3 font-bold">Juice</th>
                <th className="pb-3 font-bold">Date & Slot</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 font-bold text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredOrders.map((ord) => {
                const ordKey = ord._id || ord.id;
                const customerName = typeof ord.user === 'object' ? ord.user?.name : ord.user;
                const customerEmail = typeof ord.user === 'object' ? ord.user?.email : '';
                const selectedStatus = pendingStatuses[ordKey] ?? ord.status;
                const juiceSummary =
                  ord.items && ord.items.length > 0
                    ? ord.items.map((i) => `${i.juiceName} (${i.quantity}x)`).join(', ')
                    : 'Daily Juice Box';

                return (
                  <tr key={ordKey} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 font-mono font-bold text-slate-700">
                      #{ord.orderId || ordKey}
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                          {getInitials(customerName)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 block">{customerName || 'Customer'}</span>
                          {customerEmail && (
                            <span className="text-[11px] text-slate-400 block">{customerEmail}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 font-semibold text-slate-800 max-w-[200px]">
                      {juiceSummary}
                    </td>
                    <td className="py-3.5 text-slate-600">
                      {ord.deliveryDate ? new Date(ord.deliveryDate).toLocaleDateString() : 'Scheduled'}{' '}
                      <span className="text-slate-400">({ord.deliverySlot})</span>
                    </td>
                    <td className="py-3.5">
                      <Badge
                        variant={
                          ord.status === 'Delivered'
                            ? 'brand'
                            : ord.status === 'Out for Delivery'
                            ? 'citrus'
                            : ord.status === 'Cancelled'
                            ? 'rose'
                            : 'amber'
                        }
                      >
                        {ord.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          value={selectedStatus}
                          onChange={(e) =>
                            setPendingStatuses((prev) => ({ ...prev, [ordKey]: e.target.value }))
                          }
                          className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderMutation.mutate({ id: ordKey, status: selectedStatus })
                          }
                          disabled={updateOrderMutation.isPending}
                          className="px-3 py-1 rounded-lg bg-[#1d6b38] hover:bg-[#17552c] text-white text-xs font-bold transition-colors shadow-xs"
                        >
                          Save
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf9f5]">
      {/* Dedicated Top Dark-Green Admin Workspace Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#13381f] text-white border-b border-emerald-900/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">JuiceTech</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <Shield className="w-3 h-3" />
              ADMIN WORKSPACE
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-semibold text-emerald-100">
              {user?.name || 'Admin'}
            </span>
            <ThemeToggle variant="admin" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800/70 hover:bg-emerald-700/80 border border-emerald-700 text-xs font-semibold text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold transition-colors shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Workspace Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* Green Gradient Hero Control Banner */}
        <div className="bg-gradient-to-r from-[#134624] via-[#1c6131] to-[#4b6f21] text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
              <Shield className="w-3 h-3" />
              Role-Based Access Control (Admin)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              JuiceTech Admin Control Center
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Real-time operations hub for managing customer deliveries, subscriptions, cold-pressed menu pricing, and wallet balances.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 min-w-[190px] text-center md:text-right flex-shrink-0">
            <span className="text-[11px] font-medium text-emerald-100 block">Active Plan Value</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-300 block mt-0.5">
              ₹{activePlanValue.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-emerald-100/80 block mt-0.5">
              {activeSubs.length} active • {pausedSubs.length} paused
            </span>
          </div>
        </div>

        {feedback.message && <Alert type={feedback.type} message={feedback.message} />}

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => navigateToTab('users')}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start justify-between text-left w-full cursor-pointer hover:shadow-md hover:border-emerald-200 transition-all"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Total Users</span>
              <h3 className="text-2xl font-black text-slate-900">{allUsers.length}</h3>
              <p className="text-[11px] text-slate-400">
                {customerCount} customers • {adminCount} admins
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateToTab('subscriptions')}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start justify-between text-left w-full cursor-pointer hover:shadow-md hover:border-emerald-200 transition-all"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Active Subscriptions</span>
              <h3 className="text-2xl font-black text-slate-900">{activeSubs.length}</h3>
              <p className="text-[11px] text-slate-400">
                {pausedSubs.length} paused • {cancelledSubs.length} expired
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateToTab('orders')}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start justify-between text-left w-full cursor-pointer hover:shadow-md hover:border-amber-200 transition-all"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Pending Deliveries</span>
              <h3 className="text-2xl font-black text-slate-900">{pendingOrdersCount}</h3>
              <p className="text-[11px] text-slate-400">
                {deliveredOrdersCount} delivered • {cancelledOrdersCount} cancelled
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateToTab('users')}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-start justify-between text-left w-full cursor-pointer hover:shadow-md hover:border-emerald-200 transition-all"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 block">Total Wallet Pool</span>
              <h3 className="text-2xl font-black text-emerald-700">
                ₹{totalWalletPool.toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-slate-400">Across all customer wallets</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* 2 Health & Fulfillment Progress Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Delivery Fulfillment */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                Delivery Fulfillment
              </span>
              <span className="text-[11px] text-slate-400 font-medium">{allOrders.length} total orders</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-600 h-full transition-all"
                style={{ width: `${(deliveredOrdersCount / totalOrdersCount) * 100}%` }}
              />
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${(pendingOrdersCount / totalOrdersCount) * 100}%` }}
              />
              <div
                className="bg-slate-400 h-full transition-all"
                style={{ width: `${(cancelledOrdersCount / totalOrdersCount) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Delivered: {deliveredOrdersCount}</span>
              <span>Scheduled: {pendingOrdersCount}</span>
              <span>Cancelled: {cancelledOrdersCount}</span>
            </div>
          </div>

          {/* Subscription Health */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-amber-500" />
                Subscription Health
              </span>
              <span className="text-[11px] text-slate-400 font-medium">{allSubscriptions.length} total plans</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-600 h-full transition-all"
                style={{ width: `${(activeSubs.length / totalSubsCount) * 100}%` }}
              />
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${(pausedSubs.length / totalSubsCount) * 100}%` }}
              />
              <div
                className="bg-slate-400 h-full transition-all"
                style={{ width: `${(cancelledSubs.length / totalSubsCount) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Active: {activeSubs.length}</span>
              <span>Paused: {pausedSubs.length}</span>
              <span>Expired: {cancelledSubs.length}</span>
            </div>
          </div>
        </div>

        {/* Pill Tab Navigation Bar */}
        <div
          ref={tabsRef}
          className="bg-white rounded-2xl border border-slate-100 p-2 shadow-xs flex flex-wrap items-center justify-between gap-2 scroll-mt-20"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutGrid },
              { id: 'orders', label: `Orders (${allOrders.length})`, icon: Truck },
              { id: 'subscriptions', label: `Subscriptions (${allSubscriptions.length})`, icon: RefreshCw },
              { id: 'products', label: `Juice Menu (${juices.length})`, icon: CupSoda },
              { id: 'users', label: `Users (${allUsers.length})`, icon: Users },
              { id: 'helpdesk', label: `Helpdesk (${allTickets.length})`, icon: MessageSquare },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#1d6b38] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Button variant="primary" size="sm" icon={Plus} onClick={openAddModal}>
            Add New Blend
          </Button>
        </div>

        {/* TAB CONTENT: OVERVIEW & ORDERS */}
        {(activeTab === 'overview' || activeTab === 'orders') && renderOrdersTable()}

        {/* TAB CONTENT: SUBSCRIPTIONS */}
        {activeTab === 'subscriptions' && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                All Customer Subscriptions ({allSubscriptions.length})
              </h3>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live Cloud Subscriptions
              </span>
            </div>

            {subsLoading ? (
              <LoadingSpinner message="Fetching subscriptions..." />
            ) : allSubscriptions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No customer subscriptions found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 font-bold">Customer</th>
                      <th className="pb-3 font-bold">Plan Name</th>
                      <th className="pb-3 font-bold">Blends</th>
                      <th className="pb-3 font-bold">Frequency & Slot</th>
                      <th className="pb-3 font-bold">Monthly Total</th>
                      <th className="pb-3 font-bold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {allSubscriptions.map((sub) => {
                      const customerName = typeof sub.user === 'object' ? sub.user?.name : sub.user;
                      const customerEmail = typeof sub.user === 'object' ? sub.user?.email : '';
                      return (
                        <tr key={sub._id || sub.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5">
                            <span className="font-bold text-slate-800 block">{customerName || 'Customer'}</span>
                            {customerEmail && (
                              <span className="text-[11px] text-slate-400 block">{customerEmail}</span>
                            )}
                          </td>
                          <td className="py-3.5 font-bold text-slate-800">{sub.planName}</td>
                          <td className="py-3.5 text-slate-600">
                            {sub.items?.map((i) => `${i.quantity}x ${i.juiceName} (${i.bottleSize})`).join(', ') ||
                              'Custom Recipe'}
                          </td>
                          <td className="py-3.5">
                            <span className="font-semibold text-slate-800 block">{sub.frequency}</span>
                            <span className="text-[11px] text-slate-400 block">{sub.deliverySlot}</span>
                          </td>
                          <td className="py-3.5 font-extrabold text-emerald-700">₹{sub.monthlyTotal}</td>
                          <td className="py-3.5 text-right">
                            <Badge
                              variant={
                                sub.status === 'active'
                                  ? 'brand'
                                  : sub.status === 'paused'
                                  ? 'amber'
                                  : 'rose'
                              }
                            >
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

        {/* TAB CONTENT: JUICE MENU CRUD */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Cold-Pressed Juice Menu ({juices.length})
              </h3>
              <Button variant="primary" size="sm" icon={Plus} onClick={openAddModal}>
                Add New Blend
              </Button>
            </div>

            {juicesLoading ? (
              <LoadingSpinner message="Fetching catalogue..." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 font-bold">Image</th>
                      <th className="pb-3 font-bold">Blend Name</th>
                      <th className="pb-3 font-bold">Category</th>
                      <th className="pb-3 font-bold">Base Price</th>
                      <th className="pb-3 font-bold">Status</th>
                      <th className="pb-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {juices.map((juice) => (
                      <tr key={juice._id} className="hover:bg-slate-50/50">
                        <td className="py-3">
                          <img
                            src={juice.image}
                            alt={juice.name}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-100"
                          />
                        </td>
                        <td className="py-3 font-bold text-slate-800">{juice.name}</td>
                        <td className="py-3">
                          <Badge variant="brand">{juice.category}</Badge>
                        </td>
                        <td className="py-3 font-bold text-slate-900">₹{juice.basePrice}</td>
                        <td className="py-3">
                          <Badge variant={juice.inStock ? 'brand' : 'rose'}>
                            {juice.inStock ? 'In Stock' : 'Out of Stock'}
                          </Badge>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => openEditModal(juice)}
                            className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100"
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

        {/* TAB CONTENT: REGISTERED USERS */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Registered Accounts & Wallets ({allUsers.length})
              </h3>
              <span className="text-xs text-slate-400">
                {customerCount} customers • {adminCount} admins
              </span>
            </div>

            {usersLoading ? (
              <LoadingSpinner message="Fetching registered users..." />
            ) : allUsers.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No users found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 font-bold">User</th>
                      <th className="pb-3 font-bold">Email</th>
                      <th className="pb-3 font-bold">Role</th>
                      <th className="pb-3 font-bold">Phone</th>
                      <th className="pb-3 font-bold text-right">Wallet Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {allUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center">
                              {getInitials(u.name)}
                            </div>
                            <span className="font-bold text-slate-800">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 text-slate-600 font-mono">{u.email}</td>
                        <td className="py-3.5">
                          <Badge variant={u.role === 'admin' ? 'amber' : 'brand'}>
                            {u.role.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-slate-500">{u.phone || '—'}</td>
                        <td className="py-3.5 text-right font-extrabold text-emerald-700">
                          ₹{u.walletBalance.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: HELPDESK & FEEDBACK */}
        {activeTab === 'helpdesk' && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Customer Helpdesk & Feedback Center
                </h3>
                <p className="text-xs text-slate-400">
                  Reply to customer support tickets and review service ratings.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHelpdeskSubTab('tickets')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    helpdeskSubTab === 'tickets'
                      ? 'bg-[#1d6b38] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Support Tickets ({allTickets.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHelpdeskSubTab('feedback')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    helpdeskSubTab === 'feedback'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Feedback & Ratings ({allFeedback.length})
                </button>
              </div>
            </div>

            {helpdeskSubTab === 'tickets' ? (
              ticketsLoading ? (
                <LoadingSpinner message="Fetching customer support tickets..." />
              ) : allTickets.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold">No customer support tickets yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {allTickets.map((tkt) => {
                    const tId = tkt._id || tkt.id;
                    const customerName = typeof tkt.user === 'object' ? tkt.user?.name : tkt.user;
                    const customerEmail = typeof tkt.user === 'object' ? tkt.user?.email : '';
                    const replyHistory = parseReplyHistory(tkt.adminReply, tkt.repliedAt);
                    const replyText = ticketReplies[tId] ?? '';
                    const statusDraft =
                      ticketStatusDrafts[tId] ?? (tkt.status === 'Open' ? 'Replied' : tkt.status);

                    return (
                      <div
                        key={tId}
                        className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center">
                              {getInitials(customerName)}
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900 text-sm">{tkt.subject}</h4>
                              <span className="text-[11px] text-slate-400">
                                {customerName || 'Customer'} {customerEmail ? `(${customerEmail})` : ''} •{' '}
                                {new Date(tkt.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {tkt.category}
                            </span>
                            <Badge
                              variant={
                                tkt.status === 'Resolved'
                                  ? 'brand'
                                  : tkt.status === 'Replied'
                                  ? 'blue'
                                  : 'amber'
                              }
                            >
                              {tkt.status}
                            </Badge>
                          </div>
                        </div>

                        {/* Customer Request */}
                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Customer Request
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed">{tkt.message}</p>
                        </div>

                        {/* Admin Reply History Timeline */}
                        {replyHistory.length > 0 && (
                          <div className="space-y-2 pl-3 border-l-2 border-emerald-300">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                              Reply History ({replyHistory.length})
                            </span>
                            {replyHistory.map((entry, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-100 space-y-0.5"
                              >
                                <div className="flex items-center justify-between text-[10px] text-emerald-700 font-semibold">
                                  <span>Admin Reply #{idx + 1} ({entry.status || tkt.status})</span>
                                  {entry.timestamp && (
                                    <span className="text-emerald-600/80">
                                      {new Date(entry.timestamp).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-emerald-950 leading-relaxed">{entry.reply}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) =>
                              setTicketReplies((prev) => ({ ...prev, [tId]: e.target.value }))
                            }
                            placeholder={
                              replyHistory.length > 0
                                ? 'Send a follow-up reply...'
                                : 'Write admin reply to customer...'
                            }
                            className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                          <select
                            value={statusDraft}
                            onChange={(e) =>
                              setTicketStatusDrafts((prev) => ({ ...prev, [tId]: e.target.value }))
                            }
                            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
                          >
                            <option value="Replied">Mark Replied</option>
                            <option value="Resolved">Mark Resolved</option>
                            <option value="Open">Keep Open</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (!replyText.trim()) return;
                              const serializedReply = appendReplyHistory(
                                tkt.adminReply,
                                tkt.repliedAt,
                                replyText,
                                statusDraft
                              );
                              replyTicketMutation.mutate({
                                id: tId,
                                adminReply: serializedReply,
                                status: statusDraft,
                              });
                            }}
                            disabled={replyTicketMutation.isPending}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d6b38] hover:bg-[#17552c] text-white text-xs font-bold transition-colors shadow-xs"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {repliedTicketId === tId ? 'Reply Sent ✓' : 'Send Reply'}
                          </button>
                        </div>
                        {repliedTicketId === tId && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            ✓ Reply saved to history and status updated to {statusDraft}.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            ) : feedbackLoading ? (
              <LoadingSpinner message="Fetching customer feedback..." />
            ) : allFeedback.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No customer feedback submitted yet.</p>
            ) : (
              <div className="space-y-4">
                {allFeedback.map((fb) => {
                  const fbId = fb._id || fb.id;
                  const customerName = typeof fb.user === 'object' ? fb.user?.name : fb.user;
                  const customerEmail = typeof fb.user === 'object' ? fb.user?.email : '';
                  const noteDraft = feedbackNotes[fbId] ?? fb.adminNote ?? '';

                  return (
                    <div
                      key={fbId}
                      className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center justify-center">
                            {getInitials(customerName)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 text-xs block">
                              {customerName || 'Customer'}{' '}
                              {customerEmail && <span className="text-slate-400 font-normal">({customerEmail})</span>}
                            </span>
                            <div className="flex items-center gap-1 mt-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= fb.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                                  }`}
                                />
                              ))}
                              <span className="text-[11px] font-bold text-slate-600 ml-1">{fb.rating}/5</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="citrus">{fb.category}</Badge>
                          <span className="text-[11px] text-slate-400">
                            {new Date(fb.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border border-slate-100 leading-relaxed">
                        "{fb.comment}"
                      </p>

                      <div className="flex items-center gap-2.5">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(e) =>
                            setFeedbackNotes((prev) => ({ ...prev, [fbId]: e.target.value }))
                          }
                          placeholder="Add an admin response or thank-you note..."
                          className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!noteDraft.trim()) return;
                            replyFeedbackMutation.mutate({ id: fbId, adminNote: noteDraft.trim() });
                          }}
                          disabled={replyFeedbackMutation.isPending}
                          className="px-4 py-2 rounded-xl bg-[#1d6b38] hover:bg-[#17552c] text-white text-xs font-bold transition-colors shadow-xs"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  );
                })}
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
      </div>
    </div>
  );
};

export default Admin;
