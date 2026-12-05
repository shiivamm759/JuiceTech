import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  recycleBottles,
  checkInStreak,
  redeemCoupon,
  redeemPointsForPurchase,
  selectRewards,
} from '../redux/rewardsSlice';
import { Award, Recycle, Flame, Tag, Wallet, ArrowRight, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { getEcoClaimStatus, markEcoClaimLocally } from '../utils/ecoEligibility';
import Alert from '../common/Alert';

export default function ReduxDemo() {
  const rewards = useSelector(selectRewards);
  const dispatch = useDispatch();
  const { user, isAuthenticated, updateWalletBalance } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [customPoints, setCustomPoints] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { data: ecoClaimStatus = { isLocked: false } } = useQuery({
    queryKey: ['eco-claim-status', user?.id],
    queryFn: () => getEcoClaimStatus(user?.id),
    enabled: Boolean(isAuthenticated && user?.id),
  });
  const isClaimLocked = Boolean(isAuthenticated && ecoClaimStatus?.isLocked);

  const showFeedback = (variant, message) => {
    setFeedback({ variant, message });
  };

  const handleRecycle = () => {
    dispatch(recycleBottles(1));
    showFeedback('success', 'Glass bottle recycled! +25 Eco Points earned.');
  };

  const handleStreak = () => {
    dispatch(checkInStreak());
    showFeedback('success', 'Daily streak checked in! +15 Eco Points earned.');
  };

  const handleRedeem = (code, cost, discount) => {
    if (rewards.points < cost) {
      showFeedback('error', `Need ${cost} points! Currently you have ${rewards.points}.`);
      return;
    }
    dispatch(redeemCoupon({ code, pointsCost: cost, discountPercent: discount }));
    showFeedback('success', `Coupon ${code} (${discount}% OFF) claimed!`);
  };

  const handleConvertToWallet = async (pointsToConvert) => {
    if (isClaimLocked) {
      showFeedback(
        'error',
        'Eco-Rewards claim is locked until you place your next order and receive a glass bottle return refund.'
      );
      return;
    }
    const pts = Math.floor(Number(pointsToConvert));
    if (!pts || pts <= 0) {
      showFeedback('error', 'Please enter a valid number of points.');
      return;
    }
    if (pts > rewards.points) {
      showFeedback('error', `You only have ${rewards.points} Eco Points available.`);
      return;
    }
    if (!isAuthenticated) {
      showFeedback('error', 'Please sign in to convert Eco Points into Wallet credits.');
      navigate('/login');
      return;
    }

    setIsConverting(true);
    try {
      let newBalance = null;
      try {
        const res = await api.post('/wallet/credit', {
          amount: pts,
          description: `Eco-Rewards Redemption (${pts} pts)`,
        });
        newBalance = res.data?.walletBalance;
      } catch {
        // Fallback to direct Supabase update if backend API is unavailable
        if (!supabase) throw new Error('Unable to connect to wallet service.');
        const { data: profile } = await supabase
          .from('profiles')
          .select('wallet_balance')
          .eq('id', user.id)
          .single();

        const currentBal = Number(profile?.wallet_balance ?? user?.walletBalance ?? 0);
        newBalance = currentBal + pts;

        const { error: updateErr } = await supabase
          .from('profiles')
          .update({ wallet_balance: newBalance })
          .eq('id', user.id);

        if (updateErr) throw updateErr;

        await supabase.from('transactions').insert([
          {
            id: 'txn_' + Date.now(),
            user_id: user.id,
            type: 'credit',
            amount: pts,
            description: `Eco-Rewards Redemption (${pts} pts)`,
            status: 'Completed',
            balance_after: newBalance,
          },
        ]);
      }

      if (newBalance !== null && newBalance !== undefined) {
        updateWalletBalance(newBalance);
      }

      dispatch(redeemPointsForPurchase(pts));
      markEcoClaimLocally(user?.id);
      setCustomPoints('');
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-transactions', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['eco-claim-status', user?.id] });
      showFeedback('success', `Converted ${pts} Eco Points into ₹${pts} Wallet Credit!`);
    } catch (err) {
      showFeedback('error', err?.message || 'Failed to convert Eco Points. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            JuiceTech Sustainability Rewards
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Eco-Rewards & Loyalty Points
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
            Return your cold-pressed glass bottles and keep your daily streak alive to earn Eco Points — redeemable directly to buy juices or top up your Wallet (1 pt = ₹1).
          </p>
        </div>

        {feedback && (
          <div className="mb-6">
            <Alert
              variant={feedback.variant}
              message={feedback.message}
              onClose={() => setFeedback(null)}
            />
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Member Card, Earn Actions & Vouchers */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tier Banner */}
            <div className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-orange-500 rounded-3xl p-7 text-white shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                    Current Member Tier
                  </span>
                  <h2 className="text-3xl font-extrabold mt-1">{rewards.tier}</h2>
                </div>
                <div className="w-14 h-14 bg-white/15 backdrop-blur rounded-2xl flex items-center justify-center border border-white/20">
                  <Award className="w-8 h-8 text-orange-200" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
                  <div className="text-2xl font-extrabold">{rewards.points}</div>
                  <div className="text-xs text-emerald-50 font-medium mt-0.5">Eco Points</div>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
                  <div className="text-2xl font-extrabold">{rewards.bottlesRecycled}</div>
                  <div className="text-xs text-emerald-50 font-medium mt-0.5">Bottles Returned</div>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
                  <div className="text-2xl font-extrabold">{rewards.streakDays}🔥</div>
                  <div className="text-xs text-emerald-50 font-medium mt-0.5">Day Streak</div>
                </div>
              </div>
            </div>

            {/* Earn & Voucher Actions */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Earn Eco Points
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Log your bottle returns and daily wellness check-ins to grow your balance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleRecycle}
                  className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 transition-all text-left group"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                      <Recycle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Return 1 Glass Bottle
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Clean &amp; cap returned
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/70 px-2.5 py-1 rounded-full">
                    +25 pts
                  </span>
                </button>

                <button
                  onClick={handleStreak}
                  className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-orange-400 hover:bg-orange-50/40 dark:hover:bg-orange-950/30 transition-all text-left group"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-orange-500" />
                      Daily Streak Check-in
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Keep your habit going
                    </div>
                  </div>
                  <span className="text-xs font-bold text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-950/70 px-2.5 py-1 rounded-full">
                    +15 pts
                  </span>
                </button>
              </div>

              {/* Coupon Claims */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Redeem Points for Discount Vouchers
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => handleRedeem('ECO10', 50, 10)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-600 dark:border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Redeem 10% Coupon (50 pts)
                  </button>
                  <button
                    onClick={() => handleRedeem('GREEN20', 100, 20)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-600 dark:border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Redeem 20% Coupon (100 pts)
                  </button>
                </div>
              </div>
            </div>

            {/* Claimed Coupons */}
            {rewards.claimedCoupons.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  Your Claimed Vouchers
                </h3>
                <div className="space-y-2">
                  {rewards.claimedCoupons.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 rounded-xl"
                    >
                      <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                        {c.code}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {c.discountPercent}% OFF • Claimed {c.claimedAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Use Points to Buy Juice + How It Works */}
          <div className="lg:col-span-5 space-y-6">
            {/* Convert / Use Points for Juice */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    1 Eco Point = ₹1
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    Use Points to Buy Juice
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Redeemable Value</div>
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    ₹{rewards.points}
                  </div>
                </div>
              </div>

              {isAuthenticated && (
                <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    Current Wallet Balance
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                    ₹{user?.walletBalance ?? 0}
                  </span>
                </div>
              )}

              {isClaimLocked && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block">Eco-Rewards Claim Locked</strong>
                    <span className="text-[11px] opacity-90">
                      You&apos;ve already claimed your Eco-Rewards money. Place a new juice order and receive your glass bottle return refund to unlock the next claim.
                    </span>
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Instant Wallet Top-up from Eco Points
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isConverting || isClaimLocked || rewards.points < 50}
                    onClick={() => handleConvertToWallet(50)}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-45 disabled:cursor-not-allowed transition-all"
                  >
                    50 pts → +₹50
                  </button>
                  <button
                    type="button"
                    disabled={isConverting || isClaimLocked || rewards.points < 100}
                    onClick={() => handleConvertToWallet(100)}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-45 disabled:cursor-not-allowed transition-all"
                  >
                    100 pts → +₹100
                  </button>
                </div>

                {rewards.points > 0 && (
                  <button
                    type="button"
                    disabled={isConverting || isClaimLocked}
                    onClick={() => handleConvertToWallet(rewards.points)}
                    className="mt-2.5 w-full px-3 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Convert All ({rewards.points} pts → +₹{rewards.points} Wallet Credit)
                  </button>
                )}
              </div>

              {/* Custom Points Conversion */}
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max={rewards.points || 1}
                  disabled={isClaimLocked}
                  value={customPoints}
                  onChange={(e) => setCustomPoints(e.target.value)}
                  placeholder={`Points (max ${rewards.points})`}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                />
                <button
                  type="button"
                  disabled={isConverting || isClaimLocked || !customPoints}
                  onClick={() => handleConvertToWallet(customPoints)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isConverting ? 'Adding...' : 'Add to Wallet'}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <Link
                  to="/planner"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
                >
                  Use Points in Juice Planner
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* How Eco-Rewards Work */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                How Eco-Rewards Work
              </h3>
              <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <li className="p-3 bg-stone-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">
                    1. Return Glass Bottles (+25 pts)
                  </strong>
                  Rinse and hand back empty bottles during your next morning delivery to earn points.
                </li>
                <li className="p-3 bg-stone-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">
                    2. Keep Your Daily Streak (+15 pts)
                  </strong>
                  Check in daily to unlock higher sustainability tiers like Forest Guardian and Eco Legend.
                </li>
                <li className="p-3 bg-stone-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">
                    3. Spend Points on Fresh Juice (1 pt = ₹1)
                  </strong>
                  Convert points into Digital Wallet balance above or apply them directly at Juice Planner checkout.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
