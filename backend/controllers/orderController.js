import Order from '../models/Order.js';
import { getDBStatus } from '../config/db.js';
import { mockOrders } from './mockStore.js';

/**
 * @desc    Get logged-in user's orders
 * @route   GET /api/orders/my
 * @access  Private
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    if (getDBStatus()) {
      const orders = await Order.find({ user: userId }).sort({ deliveryDate: -1 });
      return res.json({ success: true, count: orders.length, data: orders });
    }

    const userOrders = mockOrders.filter((o) => o.user === userId || String(o.user) === String(userId));
    res.json({ success: true, count: userOrders.length, data: userOrders });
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
    if (getDBStatus()) {
      const orders = await Order.find().populate('user', 'name email').sort({ deliveryDate: -1 });
      return res.json({ success: true, count: orders.length, data: orders });
    }

    res.json({ success: true, count: mockOrders.length, data: mockOrders });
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

    if (getDBStatus()) {
      const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
      if (order) return res.json({ success: true, data: order });
    }

    const order = mockOrders.find((o) => o._id === id || o.orderId === id);
    if (order) {
      order.status = status;
      return res.json({ success: true, data: order });
    }

    res.status(404).json({ success: false, message: 'Order not found.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};
