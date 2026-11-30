import Order from '../models/Order.js';
import { getDBStatus } from '../config/db.js';
import { supabase, isSupabaseReady } from '../config/supabase.js';
import { mockOrders } from './mockStore.js';

const mapSupabaseOrder = (row) => ({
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
});

/**
 * @desc    Get logged-in user's orders
 * @route   GET /api/orders/my
 * @access  Private
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return res.json({ success: true, count: data.length, data: data.map(mapSupabaseOrder), source: 'supabase' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase get orders error:', err.message);
      }
    }

    // 2. MongoDB Check
    if (getDBStatus()) {
      const orders = await Order.find({ user: userId }).sort({ deliveryDate: -1 });
      return res.json({ success: true, count: orders.length, data: orders, source: 'mongodb' });
    }

    // 3. Mock Check
    const userOrders = mockOrders.filter((o) => o.user === userId || String(o.user) === String(userId));
    res.json({ success: true, count: userOrders.length, data: userOrders, source: 'fallback_memory' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve orders.' });
  }
};

/**
 * @desc    Get all orders (Admin only)
 * @route   GET /api/orders
 * @access  Private (Admin only)
 */
export const getAllOrders = async (req, res) => {
  try {
    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, profiles(name, email)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped = data.map((row) => ({
            ...mapSupabaseOrder(row),
            user: row.profiles ? { name: row.profiles.name, email: row.profiles.email } : { name: 'Customer' },
          }));
          return res.json({ success: true, count: mapped.length, data: mapped, source: 'supabase' });
        }
      } catch (err) {
        console.warn('⚠️ Supabase get all orders error:', err.message);
      }
    }

    // 2. MongoDB Check
    if (getDBStatus()) {
      const orders = await Order.find().populate('user', 'name email').sort({ deliveryDate: -1 });
      return res.json({ success: true, count: orders.length, data: orders, source: 'mongodb' });
    }

    // 3. Mock Check
    res.json({ success: true, count: mockOrders.length, data: mockOrders, source: 'fallback_memory' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all orders.' });
  }
};

/**
 * @desc    Update order status (Admin only)
 * @route   PATCH /api/orders/:id/status
 * @access  Private (Admin only)
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. Supabase Update
    if (isSupabaseReady()) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .update({ status })
          .eq('id', id)
          .select()
          .maybeSingle();

        if (!error && data) {
          return res.json({
            success: true,
            message: `Order status updated to ${status} in Supabase.`,
            data: mapSupabaseOrder(data),
          });
        }
      } catch (err) {
        console.warn('⚠️ Supabase order update failed:', err.message);
      }
    }

    // 2. MongoDB Update
    if (getDBStatus()) {
      const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
      if (order) return res.json({ success: true, data: order, source: 'mongodb' });
    }

    // 3. Mock Update
    const order = mockOrders.find((o) => o._id === id || o.orderId === id || o.id === id);
    if (order) {
      order.status = status;
      return res.json({ success: true, data: order, source: 'fallback_memory' });
    }

    res.status(404).json({ success: false, message: 'Order not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};
