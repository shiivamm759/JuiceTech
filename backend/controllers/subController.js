import Subscription from '../models/Subscription.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { getDBStatus } from '../config/db.js';
import { mockSubscriptions, mockOrders, mockTransactions, mockUsers } from './mockStore.js';

/**
 * @desc    Create a new subscription from Planner
 * @route   POST /api/subscriptions
 * @access  Private
 */
export const createSubscription = async (req, res) => {
  try {
    const { items, frequency, deliverySlot, startDate, monthlyTotal, planName } = req.body;
    const userId = req.user._id;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one juice to subscribe.' });
    }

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

      // Generate initial first delivery order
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
        totalAmount: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
        isPaid: true,
      });

      // Deduct first day delivery from wallet or create transaction
      const user = await User.findById(userId);
      if (user) {
        const orderAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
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
      });
    }

    // In-Memory Fallback
    const newSub = {
      _id: 'sub_' + Date.now(),
      ...subData,
      createdAt: new Date().toISOString(),
    };
    mockSubscriptions.unshift(newSub);

    // Initial order
    const orderAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const newOrder = {
      _id: 'ord_' + Date.now(),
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

    // Update mock user wallet
    const mockUser = mockUsers.find((u) => u._id === userId);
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
      message: 'Subscription created successfully! Your fresh juices are scheduled.',
      data: newSub,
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
    const userId = req.user._id;

    if (getDBStatus()) {
      const subs = await Subscription.find({ user: userId }).sort({ createdAt: -1 });
      return res.json({ success: true, count: subs.length, data: subs });
    }

    const userSubs = mockSubscriptions.filter((s) => s.user === userId || String(s.user) === String(userId));
    res.json({ success: true, count: userSubs.length, data: userSubs });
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

    if (getDBStatus()) {
      const sub = await Subscription.findById(id);
      if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

      // Ensure user owns subscription or is admin
      if (String(sub.user) !== String(req.user._id) && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized to modify this subscription.' });
      }

      sub.status = status;
      await sub.save();
      return res.json({ success: true, message: `Subscription is now ${status}.`, data: sub });
    }

    const sub = mockSubscriptions.find((s) => s._id === id);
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
    if (getDBStatus()) {
      const all = await Subscription.find().populate('user', 'name email').sort({ createdAt: -1 });
      return res.json({ success: true, count: all.length, data: all });
    }

    res.json({ success: true, count: mockSubscriptions.length, data: mockSubscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all subscriptions.' });
  }
};
