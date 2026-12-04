import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LifeBuoy,
  MessageSquare,
  Star,
  Send,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Alert from '../common/Alert';
import LoadingSpinner from '../common/LoadingSpinner';
import { parseReplyHistory } from '../utils/helpdeskHistory';

const LOCAL_TICKETS_KEY = 'juicetech_helpdesk_tickets';
const LOCAL_FEEDBACK_KEY = 'juicetech_helpdesk_feedback';

const readLocal = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const writeLocal = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
};

/**
 * CUSTOMER HELPDESK & FEEDBACK PORTAL
 * Allows customers to raise support tickets (with admin replies) and submit ratings/feedback.
 */
export const Helpdesk = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id || user?._id;

  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'feedback'
  const [feedbackToast, setFeedbackToast] = useState({ type: '', message: '' });

  // Ticket Form State
  const [subject, setSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Delivery Issue');
  const [ticketMessage, setTicketMessage] = useState('');

  // Feedback Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackCategory, setFeedbackCategory] = useState('Overall Experience');
  const [comment, setComment] = useState('');

  const showToast = (type, message) => {
    setFeedbackToast({ type, message });
    setTimeout(() => setFeedbackToast({ type: '', message: '' }), 4000);
  };

  // 1. Fetch Customer's Support Tickets
  const { data: tickets = [], isLoading: ticketsLoading } = useQuery({
    queryKey: ['helpdesk', 'tickets', 'my', userId],
    queryFn: async () => {
      try {
        const res = await api.get('/helpdesk/tickets/my');
        if (res.data?.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}

      if (supabase && userId) {
        try {
          const { data, error } = await supabase
            .from('helpdesk_tickets')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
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

      return readLocal(LOCAL_TICKETS_KEY).filter((t) => String(t.userId) === String(userId));
    },
    enabled: Boolean(userId),
  });

  // 2. Fetch Customer's Feedback
  const { data: myFeedback = [], isLoading: feedbackLoading } = useQuery({
    queryKey: ['helpdesk', 'feedback', 'my', userId],
    queryFn: async () => {
      try {
        const res = await api.get('/helpdesk/feedback/my');
        if (res.data?.success && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {}

      if (supabase && userId) {
        try {
          const { data, error } = await supabase
            .from('feedback')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return data.map((row) => ({
              _id: row.id,
              id: row.id,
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

      return readLocal(LOCAL_FEEDBACK_KEY).filter((f) => String(f.userId) === String(userId));
    },
    enabled: Boolean(userId),
  });

  // 3. Create Support Ticket Mutation
  const createTicketMutation = useMutation({
    mutationFn: async (payload) => {
      try {
        const res = await api.post('/helpdesk/tickets', payload);
        if (res.data?.success) return res.data;
      } catch {}

      const ticketId = 'tkt_' + Date.now();
      if (supabase && userId) {
        try {
          const { data, error } = await supabase
            .from('helpdesk_tickets')
            .insert([
              {
                id: ticketId,
                user_id: userId,
                subject: payload.subject,
                category: payload.category,
                message: payload.message,
                status: 'Open',
                admin_reply: '',
              },
            ])
            .select()
            .single();

          if (!error && data) {
            return { success: true, message: 'Support ticket raised! Our admin team will reply shortly.', data };
          }
        } catch {}
      }

      // Local fallback if table isn't created yet
      const localTicket = {
        _id: ticketId,
        id: ticketId,
        userId,
        user: { name: user?.name || 'Customer', email: user?.email || '' },
        subject: payload.subject,
        category: payload.category,
        message: payload.message,
        status: 'Open',
        adminReply: '',
        createdAt: new Date().toISOString(),
      };
      const existing = readLocal(LOCAL_TICKETS_KEY);
      writeLocal(LOCAL_TICKETS_KEY, [localTicket, ...existing]);
      return { success: true, message: 'Support ticket raised!', data: localTicket };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk', 'tickets'] });
      setSubject('');
      setTicketMessage('');
      showToast('success', data.message || 'Support ticket submitted!');
    },
    onError: (err) => {
      showToast('error', err.message || 'Could not submit ticket.');
    },
  });

  // 4. Submit Feedback Mutation
  const createFeedbackMutation = useMutation({
    mutationFn: async (payload) => {
      try {
        const res = await api.post('/helpdesk/feedback', payload);
        if (res.data?.success) return res.data;
      } catch {}

      const fbId = 'fb_' + Date.now();
      if (supabase && userId) {
        try {
          const { data, error } = await supabase
            .from('feedback')
            .insert([
              {
                id: fbId,
                user_id: userId,
                rating: Number(payload.rating),
                category: payload.category,
                comment: payload.comment,
                admin_note: '',
              },
            ])
            .select()
            .single();

          if (!error && data) {
            return { success: true, message: 'Thank you for your feedback!', data };
          }
        } catch {}
      }

      const localFb = {
        _id: fbId,
        id: fbId,
        userId,
        user: { name: user?.name || 'Customer', email: user?.email || '' },
        rating: Number(payload.rating),
        category: payload.category,
        comment: payload.comment,
        adminNote: '',
        createdAt: new Date().toISOString(),
      };
      const existing = readLocal(LOCAL_FEEDBACK_KEY);
      writeLocal(LOCAL_FEEDBACK_KEY, [localFb, ...existing]);
      return { success: true, message: 'Thank you for your feedback!', data: localFb };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk', 'feedback'] });
      queryClient.invalidateQueries({ queryKey: ['public-feedback'] });
      setComment('');
      setRating(5);
      showToast('success', data.message || 'Feedback submitted!');
    },
    onError: (err) => {
      showToast('error', err.message || 'Could not submit feedback.');
    },
  });

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !ticketMessage.trim()) {
      showToast('error', 'Please fill in both Subject and Message.');
      return;
    }
    createTicketMutation.mutate({
      subject: subject.trim(),
      category: ticketCategory,
      message: ticketMessage.trim(),
    });
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('error', 'Please write a short feedback comment.');
      return;
    }
    createFeedbackMutation.mutate({
      rating,
      category: feedbackCategory,
      comment: comment.trim(),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <Sidebar />

        <main className="flex-1 w-full space-y-6">
          {/* Page Header */}
          <div className="border-b border-slate-100 pb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1.5">
              <LifeBuoy className="w-3.5 h-3.5" /> Customer Support & Reviews
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Helpdesk & Feedback
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Raise a support ticket for direct Admin assistance or share your experience with our cold-pressed blends.
            </p>
          </div>

          {feedbackToast.message && <Alert type={feedbackToast.type} message={feedbackToast.message} />}

          {/* Two-Tab Switcher */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'tickets'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Support Tickets ({tickets.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('feedback')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'feedback'
                  ? 'bg-citrus-500 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              Feedback & Ratings ({myFeedback.length})
            </button>
          </div>

          {/* TAB 1: SUPPORT TICKETS */}
          {activeTab === 'tickets' && (
            <div className="space-y-6">
              {/* Raise Ticket Form */}
              <form
                onSubmit={handleTicketSubmit}
                className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-4"
              >
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">Raise a New Support Ticket</h2>
                  <p className="text-xs text-slate-400">
                    Your query goes directly to the JuiceTech Admin team and replies appear below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Morning delivery slot change"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Issue Category
                    </label>
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="Delivery Issue">Delivery Issue</option>
                      <option value="Subscription">Subscription & Schedule</option>
                      <option value="Wallet & Billing">Wallet & Billing</option>
                      <option value="Product Quality">Product Quality</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Describe Your Issue
                  </label>
                  <textarea
                    rows="3"
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Share order ID, date, or details so we can help quickly..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    icon={Send}
                    isLoading={createTicketMutation.isPending}
                  >
                    Submit Ticket to Admin
                  </Button>
                </div>
              </form>

              {/* My Tickets List */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                  My Raised Tickets
                </h3>

                {ticketsLoading ? (
                  <LoadingSpinner message="Loading your support tickets..." />
                ) : tickets.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 space-y-2">
                    <Clock className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-xs">No support tickets raised yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((t) => {
                      const replyHistory = parseReplyHistory(t.adminReply, t.repliedAt);
                      return (
                      <div
                        key={t._id || t.id}
                        className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-slate-900 text-sm">{t.subject}</h4>
                              <Badge
                                variant={
                                  t.status === 'Resolved'
                                    ? 'brand'
                                    : t.status === 'Replied'
                                    ? 'blue'
                                    : 'amber'
                                }
                              >
                                {t.status}
                              </Badge>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">
                                {t.category}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              Raised on {new Date(t.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Your Request
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed">{t.message}</p>
                        </div>

                        {replyHistory.length > 0 ? (
                          <div className="space-y-2 pl-3 border-l-2 border-emerald-300">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                              Admin Reply History ({replyHistory.length})
                            </span>
                            {replyHistory.map((entry, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-1"
                              >
                                <div className="flex items-center justify-between text-[10px] font-bold text-emerald-800">
                                  <span className="flex items-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5" /> Admin Reply #{idx + 1}
                                  </span>
                                  {entry.timestamp && (
                                    <span className="font-normal text-emerald-700">
                                      {new Date(entry.timestamp).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-emerald-950 leading-relaxed">{entry.reply}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            Awaiting reply from Admin team...
                          </p>
                        )}
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FEEDBACK & RATINGS */}
          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <form
                onSubmit={handleFeedbackSubmit}
                className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-5"
              >
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">Share Your Feedback</h2>
                  <p className="text-xs text-slate-400">
                    Rate our cold-pressed juices, delivery punctuality, and overall experience.
                  </p>
                </div>

                {/* Star Rating Picker */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Your Rating
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= (hoverRating || rating)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-bold text-slate-700">{rating} / 5</span>
                    </div>
                  </div>

                  <div className="sm:w-64">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Feedback Category
                    </label>
                    <select
                      value={feedbackCategory}
                      onChange={(e) => setFeedbackCategory(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="Overall Experience">Overall Experience</option>
                      <option value="Juice Taste & Freshness">Juice Taste & Freshness</option>
                      <option value="Delivery Punctuality">Delivery Punctuality</option>
                      <option value="App Experience">App Experience</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Your Review
                  </label>
                  <textarea
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you loved or how we can improve..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    icon={Sparkles}
                    isLoading={createFeedbackMutation.isPending}
                  >
                    Submit Feedback
                  </Button>
                </div>
              </form>

              {/* My Submitted Feedback List */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                  My Submitted Feedback
                </h3>

                {feedbackLoading ? (
                  <LoadingSpinner message="Loading your feedback..." />
                ) : myFeedback.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No feedback submitted yet.</p>
                ) : (
                  <div className="space-y-4">
                    {myFeedback.map((fb) => (
                      <div
                        key={fb._id || fb.id}
                        className="p-5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= fb.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <Badge variant="citrus">{fb.category}</Badge>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {new Date(fb.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">{fb.comment}</p>

                        {fb.adminNote && (
                          <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900">
                            <strong className="font-bold">Admin Response:</strong> {fb.adminNote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Helpdesk;
