import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Wallet as WalletIcon,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
} from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { mapTransactionRow } from '../utils/supabaseMappers';
import Sidebar from '../components/layout/Sidebar';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Alert from '../common/Alert';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * UNIT V & VI: ACADEMIC DIGITAL WALLET MODULE
 * Demonstrates simulated credits/debits, balance synchronization with Context and React Query.
 */
export const Wallet = () => {
  const { user, updateWalletBalance } = useAuth();
  const queryClient = useQueryClient();

  const [customAmount, setCustomAmount] = useState('');
  const [successToast, setSuccessToast] = useState('');
  const [errorToast, setErrorToast] = useState('');

  // Fetch wallet balance and transaction ledger with Supabase fallback
  const { data: walletData, isLoading, isError } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      // 1. Try Express API
      try {
        const res = await api.get('/wallet');
        if (res.data && res.data.success && res.data.data) {
          return res.data.data;
        }
      } catch (err) {
        console.warn('API get wallet notice, using direct Supabase fallback:', err.message);
      }

      // 2. Direct Supabase Fallback
      if (supabase && (user?.id || user?._id)) {
        try {
          const userId = user.id || user._id;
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

          const mappedTxns = (txns || []).map(mapTransactionRow);

          const balance = profile ? Number(profile.wallet_balance) : (user.walletBalance ?? 500);
          const totalCredits = mappedTxns.filter((t) => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
          const totalDebits = mappedTxns.filter((t) => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);

          return {
            balance,
            totalCredits,
            totalDebits,
            transactions: mappedTxns,
          };
        } catch (sbErr) {
          console.warn('Direct Supabase wallet error:', sbErr.message);
        }
      }

      return {
        balance: user?.walletBalance ?? 500,
        totalCredits: 0,
        totalDebits: 0,
        transactions: [],
      };
    },
  });

  // Credit top-up mutation with Supabase fallback
  const creditMutation = useMutation({
    mutationFn: async ({ amount, description }) => {
      const topUpAmount = Number(amount);

      // 1. Try Express API
      try {
        const res = await api.post('/wallet/credit', { amount: topUpAmount, description });
        if (res.data && res.data.success) {
          return res.data;
        }
      } catch (err) {
        console.warn('API credit wallet notice, using direct Supabase fallback:', err.message);
      }

      // 2. Direct Supabase Fallback
      if (supabase && (user?.id || user?._id)) {
        const userId = user.id || user._id;

        const { data: profile } = await supabase
          .from('profiles')
          .select('wallet_balance')
          .eq('id', userId)
          .maybeSingle();

        const currentBal = Number(profile?.wallet_balance ?? user?.walletBalance ?? 0);
        const newBal = currentBal + topUpAmount;
        const settledDebt = currentBal < 0 ? Math.min(Math.abs(currentBal), topUpAmount) : 0;

        if (!profile) {
          await supabase.from('profiles').upsert([
            {
              id: userId,
              name: user?.name || 'Student Customer',
              email: user?.email || `${userId}@juicetech.com`,
              role: user?.role || 'customer',
              phone: user?.phone || '',
              wallet_balance: newBal,
            },
          ]);
        } else {
          await supabase.from('profiles').update({ wallet_balance: newBal }).eq('id', userId);
        }

        const txnId = 'txn_' + Date.now();
        const txnDescription =
          settledDebt > 0
            ? `${description || `Top-up (+₹${topUpAmount})`} • ₹${settledDebt} adjusted toward earlier dues`
            : description || `Simulated Student Top-up (+₹${topUpAmount})`;

        await supabase.from('transactions').insert([
          {
            id: txnId,
            user_id: userId,
            type: 'credit',
            amount: topUpAmount,
            description: txnDescription,
            status: 'Completed',
            balance_after: newBal,
          },
        ]);

        return {
          success: true,
          balance: newBal,
          message:
            settledDebt > 0
              ? `Credited ₹${topUpAmount} (₹${settledDebt} adjusted toward earlier dues). New balance: ₹${newBal}`
              : `Successfully credited ₹${topUpAmount} to your JuiceTech wallet!`,
        };
      }

      const newBal = (user?.walletBalance ?? 500) + topUpAmount;
      return {
        success: true,
        balance: newBal,
        message: `Successfully credited ₹${topUpAmount} (Demo Mode)!`,
      };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      updateWalletBalance(data.balance);
      setSuccessToast(data.message || 'Wallet recharged successfully!');
      setCustomAmount('');
      setTimeout(() => setSuccessToast(''), 4000);
    },
    onError: (err) => {
      setErrorToast(err.response?.data?.message || err.message || 'Recharge failed.');
    },
  });

  const handleQuickRecharge = (amount) => {
    creditMutation.mutate({
      amount,
      description: `Simulated University Student Top-up (+₹${amount})`,
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const val = Number(customAmount);
    if (!val || val <= 0) {
      setErrorToast('Please enter a valid amount greater than ₹0.');
      return;
    }
    creditMutation.mutate({
      amount: val,
      description: `Custom Simulated Top-up (+₹${val})`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <Sidebar />

        <main className="flex-1 w-full space-y-8">
          <div className="border-b border-slate-100 pb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Campus Cashless Ecosystem
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              JuiceTech Digital Wallet
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Seamless daily auto-deductions for juice deliveries and instant eco-reward recycling refunds.
            </p>
          </div>

          {/* Academic notice banner */}
          <div className="bg-amber-50/80 border border-amber-200/60 p-4 rounded-2xl flex items-start gap-3">
            <Coins className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong>Academic Demonstration Wallet:</strong> This digital wallet operates entirely in simulation mode. No real bank accounts or payment gateways are accessed. You can freely top-up simulated credits to test subscription billing.
            </div>
          </div>

          {successToast && <Alert type="success" message={successToast} />}
          {errorToast && <Alert type="error" message={errorToast} />}

          {isLoading ? (
            <LoadingSpinner message="Fetching wallet balances..." />
          ) : (
            <>
              {/* Wallet Summary Banner & Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Balance Card */}
                <div className="bg-gradient-to-tr from-brand-700 via-emerald-600 to-citrus-600 rounded-3xl p-6 sm:p-7 text-white shadow-xl shadow-brand-600/20 md:col-span-1 space-y-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                      Available Balance
                    </span>
                    <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                      <WalletIcon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  <div>
                    {(() => {
                      const rawBalance = Number(walletData?.balance ?? user?.walletBalance ?? 0);
                      const hasDebt = rawBalance < 0;
                      return (
                        <>
                          <span className="text-3xl sm:text-4xl font-black">
                            ₹{hasDebt ? 0 : rawBalance}
                          </span>
                          {hasDebt ? (
                            <span className="inline-block text-[11px] font-bold bg-rose-500/30 border border-rose-300/40 text-white px-2.5 py-1 rounded-lg mt-2">
                              Pending Dues: ₹{Math.abs(rawBalance)} (auto-adjusted on next top-up)
                            </span>
                          ) : (
                            <span className="text-xs text-emerald-100 block mt-1">
                              Ready for upcoming daily dispatches
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div className="pt-2 text-[10px] text-emerald-200 border-t border-white/20">
                    User ID: {user?.email}
                  </div>
                </div>

                {/* Total Credits & Debits Stats */}
                <div className="grid grid-cols-2 gap-4 md:col-span-2">
                  <Card padding="default" className="space-y-2 border-emerald-100/60">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                      <ArrowDownLeft className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Total Simulated Credits</span>
                      <h3 className="text-2xl font-black text-emerald-700">
                        +₹{walletData?.totalCredits ?? 0}
                      </h3>
                      <p className="text-[11px] text-slate-400">Bonus & test top-ups</p>
                    </div>
                  </Card>

                  <Card padding="default" className="space-y-2 border-rose-100/60">
                    <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Total Subscription Debits</span>
                      <h3 className="text-2xl font-black text-rose-700">
                        -₹{walletData?.totalDebits ?? 0}
                      </h3>
                      <p className="text-[11px] text-slate-400">Lifetime juice plan spending</p>
                    </div>
                  </Card>
                </div>
              </div>

              {/* SIMULATED TOP-UP ACTION BOX */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Add Simulated Credits (Academic Test Top-up)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Click a preset chip or enter an amount to test wallet debits during order dispatches.
                  </p>
                </div>

                {/* Quick chip buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  {[500, 1000, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleQuickRecharge(amt)}
                      disabled={creditMutation.isPending}
                      className="px-4 py-2 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 text-xs font-bold text-slate-800 hover:text-brand-700 transition-all shadow-xs"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>

                {/* Custom top-up input */}
                <form onSubmit={handleCustomSubmit} className="flex gap-3 max-w-md pt-2">
                  <input
                    type="number"
                    min="50"
                    placeholder="Enter custom amount (e.g. 750)"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={creditMutation.isPending}
                    icon={Plus}
                  >
                    Credit Wallet
                  </Button>
                </form>
              </div>

              {/* TRANSACTION LEDGER */}
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Transaction History</h3>
                  <p className="text-xs text-slate-400">Audit trail of all credits and subscription debits</p>
                </div>

                {walletData?.transactions?.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No wallet transactions logged.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                          <th className="pb-3 font-semibold">Txn ID</th>
                          <th className="pb-3 font-semibold">Description</th>
                          <th className="pb-3 font-semibold">Date</th>
                          <th className="pb-3 font-semibold">Type</th>
                          <th className="pb-3 font-semibold text-right">Amount</th>
                          <th className="pb-3 font-semibold text-right">Post-Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {walletData?.transactions?.map((t) => (
                          <tr key={t._id} className="hover:bg-slate-50/50">
                            <td className="py-3 font-mono font-bold text-slate-700">{t.transactionId}</td>
                            <td className="py-3 text-slate-800 font-medium">{t.description}</td>
                            <td className="py-3 text-slate-400">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3">
                              <Badge variant={t.type === 'credit' ? 'brand' : 'rose'}>
                                {t.type.toUpperCase()}
                              </Badge>
                            </td>
                            <td
                              className={`py-3 text-right font-extrabold ${
                                t.type === 'credit' ? 'text-emerald-700' : 'text-rose-600'
                              }`}
                            >
                              {t.type === 'credit' ? `+₹${t.amount}` : `-₹${t.amount}`}
                            </td>
                            <td className="py-3 text-right font-semibold text-slate-600">
                              ₹{t.balanceAfter ?? '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Wallet;
