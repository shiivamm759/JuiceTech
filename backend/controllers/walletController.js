import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { getDBStatus } from '../config/db.js';
import { supabase, isSupabaseReady } from '../config/supabase.js';
import { mockTransactions, mockUsers } from './mockStore.js';

const mapSupabaseTransaction = (row) => ({
  _id: row.id,
  id: row.id,
  transactionId: 'TXN-' + (row.id.length > 6 ? row.id.slice(-6).toUpperCase() : row.id.toUpperCase()),
  user: row.user_id,
  type: row.type,
  amount: Number(row.amount),
  description: row.description,
  status: row.status,
  balanceAfter: Number(row.balance_after),
  createdAt: row.created_at,
});

/**
 * @desc    Get current user's wallet details & transactions
 * @route   GET /api/wallet
 * @access  Private
 */
export const getWalletData = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('wallet_balance')
          .eq('id', userId)
          .maybeSingle();

        const { data: txns } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        const mappedTxns = (txns || []).map(mapSupabaseTransaction);
        const balance = profile ? Number(profile.wallet_balance) : 500;

        const totalCredits = mappedTxns
          .filter((t) => t.type === 'credit')
          .reduce((sum, t) => sum + t.amount, 0);

        const totalDebits = mappedTxns
          .filter((t) => t.type === 'debit')
          .reduce((sum, t) => sum + t.amount, 0);

        return res.json({
          success: true,
          data: {
            balance,
            totalCredits,
            totalDebits,
            transactions: mappedTxns,
          },
          source: 'supabase',
        });
      } catch (sbErr) {
        console.warn('⚠️ Supabase wallet query error:', sbErr.message);
      }
    }

    // 2. MongoDB Check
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
        source: 'mongodb',
      });
    }

    // 3. Mock Store Fallback
    const mockUser = mockUsers.find((u) => u._id === userId || u.email === req.user.email);
    const userTxns = mockTransactions.filter((t) => t.user === userId || String(t.user) === String(userId));

    const totalCredits = userTxns
      .filter((t) => t.type === 'credit' && (t.status === 'Success' || t.status === 'Completed'))
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebits = userTxns
      .filter((t) => t.type === 'debit' && (t.status === 'Success' || t.status === 'Completed'))
      .reduce((sum, t) => sum + t.amount, 0);

    res.json({
      success: true,
      data: {
        balance: mockUser ? mockUser.walletBalance : 850,
        totalCredits,
        totalDebits,
        transactions: userTxns,
      },
      source: 'fallback_memory',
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
    const userId = req.user._id || req.user.id;
    const { amount, description } = req.body;

    const creditAmount = Number(amount);
    if (!creditAmount || creditAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid recharge amount.' });
    }

    // 1. Supabase Check
    if (isSupabaseReady()) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('wallet_balance')
          .eq('id', userId)
          .maybeSingle();

        const currentBal = Number(profile?.wallet_balance ?? 0);
        const newBal = currentBal + creditAmount;
        const settledDebt = currentBal < 0 ? Math.min(Math.abs(currentBal), creditAmount) : 0;

        await supabase.from('profiles').update({ wallet_balance: newBal }).eq('id', userId);

        const txnId = 'txn_' + Date.now();
        const txnDescription =
          settledDebt > 0
            ? `${description || `Top-up (+₹${creditAmount})`} • ₹${settledDebt} adjusted toward earlier dues`
            : description || `Simulated Student Top-up (+₹${creditAmount})`;

        const { data: newTxn, error: txnErr } = await supabase
          .from('transactions')
          .insert([
            {
              id: txnId,
              user_id: userId,
              type: 'credit',
              amount: creditAmount,
              description: txnDescription,
              status: 'Completed',
              balance_after: newBal,
            },
          ])
          .select()
          .single();

        if (!txnErr && newTxn) {
          return res.status(201).json({
            success: true,
            message:
              settledDebt > 0
                ? `Credited ₹${creditAmount} (₹${settledDebt} adjusted toward earlier dues). New balance: ₹${newBal}`
                : `Successfully credited ₹${creditAmount} to your JuiceTech wallet!`,
            balance: newBal,
            transaction: mapSupabaseTransaction(newTxn),
            source: 'supabase',
          });
        }
      } catch (sbErr) {
        console.warn('⚠️ Supabase wallet top-up failed:', sbErr.message);
      }
    }

    // 2. MongoDB Check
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
        source: 'mongodb',
      });
    }

    // 3. Mock Check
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
      source: 'fallback_memory',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process recharge.' });
  }
};
