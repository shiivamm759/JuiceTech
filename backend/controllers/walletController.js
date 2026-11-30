import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { getDBStatus } from '../config/db.js';
import { mockTransactions, mockUsers } from './mockStore.js';

/**
 * @desc    Get current user's wallet details & transactions
 * @route   GET /api/wallet
 * @access  Private
 */
export const getWalletData = async (req, res) => {
  try {
    const userId = req.user._id;

    if (getDBStatus()) {
      const user = await User.findById(userId);
      const transactions = await Transaction.find({ user: userId }).sort({ createdAt: -1 });

      const totalCredits = transactions
        .filter((t) => t.type === 'credit' && t.status === 'Success')
        .reduce((sum, t) => sum + t.amount, 0);

      const totalDebits = transactions
        .filter((t) => t.type === 'debit' && t.status === 'Success')
        .reduce((sum, t) => sum + t.amount, 0);

      return res.json({
        success: true,
        data: {
          balance: user ? user.walletBalance : 500,
          totalCredits,
          totalDebits,
          transactions,
        },
      });
    }

    const mockUser = mockUsers.find((u) => u._id === userId || u.email === req.user.email);
    const userTxns = mockTransactions.filter((t) => t.user === userId || String(t.user) === String(userId));

    const totalCredits = userTxns
      .filter((t) => t.type === 'credit' && t.status === 'Success')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebits = userTxns
      .filter((t) => t.type === 'debit' && t.status === 'Success')
      .reduce((sum, t) => sum + t.amount, 0);

    res.json({
      success: true,
      data: {
        balance: mockUser ? mockUser.walletBalance : 850,
        totalCredits,
        totalDebits,
        transactions: userTxns,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve wallet information.' });
  }
};

/**
 * @desc    Add simulated funds to wallet (Academic Demonstration)
 * @route   POST /api/wallet/credit
 * @access  Private
 */
export const addFunds = async (req, res) => {
  try {
    const userId = req.user._id;
    const { amount, description } = req.body;

    const creditAmount = Number(amount);
    if (!creditAmount || creditAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid recharge amount.' });
    }

    if (getDBStatus()) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

      user.walletBalance += creditAmount;
      await user.save();

      const txn = await Transaction.create({
        user: userId,
        type: 'credit',
        amount: creditAmount,
        description: description || `Simulated Student Top-up (+₹${creditAmount})`,
        status: 'Success',
        balanceAfter: user.walletBalance,
      });

      return res.status(201).json({
        success: true,
        message: `Successfully credited ₹${creditAmount} to your JuiceTech wallet!`,
        balance: user.walletBalance,
        transaction: txn,
      });
    }

    const mockUser = mockUsers.find((u) => u._id === userId || u.email === req.user.email);
    const newBalance = (mockUser ? mockUser.walletBalance : 500) + creditAmount;
    if (mockUser) mockUser.walletBalance = newBalance;

    const newTxn = {
      _id: 'txn_' + Date.now(),
      transactionId: 'TXN-' + Date.now().toString(36).toUpperCase(),
      user: userId,
      type: 'credit',
      amount: creditAmount,
      description: description || `Simulated Academic Top-up (+₹${creditAmount})`,
      status: 'Success',
      balanceAfter: newBalance,
      createdAt: new Date().toISOString(),
    };
    mockTransactions.unshift(newTxn);

    res.status(201).json({
      success: true,
      message: `Successfully credited ₹${creditAmount} to your JuiceTech wallet!`,
      balance: newBalance,
      transaction: newTxn,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process recharge.' });
  }
};
