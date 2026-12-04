import { supabase, isSupabaseReady } from '../config/supabase.js';
import { mockTickets, mockFeedback } from './mockStore.js';

const mapTicket = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : row.user_id,
  userId: row.user_id,
  subject: row.subject,
  category: row.category,
  message: row.message,
  status: row.status,
  adminReply: row.admin_reply || '',
  repliedAt: row.replied_at,
  createdAt: row.created_at,
});

const mapFeedback = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : row.user_id,
  userId: row.user_id,
  rating: Number(row.rating),
  category: row.category,
  comment: row.comment,
  adminNote: row.admin_note || '',
  createdAt: row.created_at,
});

/**
 * Customer: Create a new support ticket
 */
export const createTicket = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { subject, category, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required.' });
    }

    const ticketId = 'tkt_' + Date.now();

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('helpdesk_tickets')
          .insert([
            {
              id: ticketId,
              user_id: userId,
              subject: subject.trim(),
              category: category || 'Delivery Issue',
              message: message.trim(),
              status: 'Open',
              admin_reply: '',
            },
          ])
          .select()
          .single();

        if (!error && data) {
          return res.status(201).json({
            success: true,
            message: 'Support ticket raised! Our admin team will reply shortly.',
            data: mapTicket(data),
          });
        }
      } catch (err) {
        console.warn('Supabase create ticket error:', err.message);
      }
    }

    const newTicket = {
      _id: ticketId,
      id: ticketId,
      user: { name: req.user.name || 'Customer', email: req.user.email || '' },
      userId,
      subject: subject.trim(),
      category: category || 'Delivery Issue',
      message: message.trim(),
      status: 'Open',
      adminReply: '',
      repliedAt: null,
      createdAt: new Date().toISOString(),
    };
    mockTickets.unshift(newTicket);

    res.status(201).json({
      success: true,
      message: 'Support ticket raised!',
      data: newTicket,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create support ticket.' });
  }
};

/**
 * Customer: Get logged-in customer's own tickets
 */
export const getMyTickets = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('helpdesk_tickets')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, data: data.map(mapTicket) });
        }
      } catch {}
    }

    const mine = mockTickets.filter((t) => String(t.userId) === String(userId));
    res.json({ success: true, data: mine });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch tickets.' });
  }
};

/**
 * Admin: Get all customer tickets
 */
export const getAllTickets = async (req, res) => {
  try {
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('helpdesk_tickets')
          .select('*, profiles(name, email)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, data: data.map(mapTicket) });
        }
      } catch {}
    }

    res.json({ success: true, data: mockTickets });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch all tickets.' });
  }
};

/**
 * Admin: Reply to a customer ticket and update status
 */
export const replyToTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminReply, status } = req.body;

    if (!adminReply || !adminReply.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a reply message.' });
    }

    const nextStatus = ['Open', 'Replied', 'Resolved'].includes(status) ? status : 'Replied';

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('helpdesk_tickets')
          .update({
            admin_reply: adminReply.trim(),
            status: nextStatus,
            replied_at: new Date().toISOString(),
          })
          .eq('id', id)
          .select('*, profiles(name, email)')
          .maybeSingle();

        if (!error && data) {
          return res.json({
            success: true,
            message: 'Reply sent to customer!',
            data: mapTicket(data),
          });
        }
      } catch {}
    }

    const tkt = mockTickets.find((t) => t._id === id || t.id === id);
    if (!tkt) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    tkt.adminReply = adminReply.trim();
    tkt.status = nextStatus;
    tkt.repliedAt = new Date().toISOString();

    res.json({ success: true, message: 'Reply sent to customer!', data: tkt });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to send reply.' });
  }
};

/**
 * Customer: Submit feedback & star rating
 */
export const createFeedback = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { rating, category, comment } = req.body;

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5 || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide a rating (1-5) and feedback comment.' });
    }

    const fbId = 'fb_' + Date.now();

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .insert([
            {
              id: fbId,
              user_id: userId,
              rating: numRating,
              category: category || 'Overall Experience',
              comment: comment.trim(),
              admin_note: '',
            },
          ])
          .select()
          .single();

        if (!error && data) {
          return res.status(201).json({
            success: true,
            message: 'Thank you for your feedback!',
            data: mapFeedback(data),
          });
        }
      } catch {}
    }

    const newFb = {
      _id: fbId,
      id: fbId,
      user: { name: req.user.name || 'Customer', email: req.user.email || '' },
      userId,
      rating: numRating,
      category: category || 'Overall Experience',
      comment: comment.trim(),
      adminNote: '',
      createdAt: new Date().toISOString(),
    };
    mockFeedback.unshift(newFb);

    res.status(201).json({ success: true, message: 'Thank you for your feedback!', data: newFb });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to submit feedback.' });
  }
};

/**
 * Customer: Get logged-in customer's feedback
 */
export const getMyFeedback = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, data: data.map(mapFeedback) });
        }
      } catch {}
    }

    const mine = mockFeedback.filter((f) => String(f.userId) === String(userId));
    res.json({ success: true, data: mine });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch feedback.' });
  }
};

/**
 * Admin: Get all customer feedback
 */
export const getAllFeedback = async (req, res) => {
  try {
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .select('*, profiles(name, email)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, data: data.map(mapFeedback) });
        }
      } catch {}
    }

    res.json({ success: true, data: mockFeedback });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch all feedback.' });
  }
};

/**
 * Admin: Acknowledge or add note to customer feedback
 */
export const replyToFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminNote } = req.body;

    if (!adminNote || !adminNote.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a response note.' });
    }

    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .update({ admin_note: adminNote.trim() })
          .eq('id', id)
          .select('*, profiles(name, email)')
          .maybeSingle();

        if (!error && data) {
          return res.json({ success: true, message: 'Feedback response saved!', data: mapFeedback(data) });
        }
      } catch {}
    }

    const fb = mockFeedback.find((f) => f._id === id || f.id === id);
    if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found.' });

    fb.adminNote = adminNote.trim();
    res.json({ success: true, message: 'Feedback response saved!', data: fb });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to save feedback response.' });
  }
};

/**
 * Public: Get customer feedback for Homepage testimonials slider
 */
export const getPublicFeedback = async (req, res) => {
  try {
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .select('id, rating, category, comment, created_at, profiles(name)')
          .order('created_at', { ascending: false })
          .limit(20);

        if (!error && data) {
          const formatted = data.map((row) => ({
            id: row.id,
            name: row.profiles?.name || 'JuiceTech Customer',
            role: row.category || 'Verified Subscriber',
            rating: Number(row.rating) || 5,
            comment: row.comment,
          }));
          return res.json({ success: true, data: formatted });
        }
      } catch {}
    }

    const formattedMock = mockFeedback.map((f) => ({
      id: f.id || f._id,
      name: typeof f.user === 'object' ? f.user?.name : 'JuiceTech Customer',
      role: f.category || 'Verified Subscriber',
      rating: Number(f.rating) || 5,
      comment: f.comment,
    }));
    res.json({ success: true, data: formattedMock });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch public feedback.' });
  }
};
