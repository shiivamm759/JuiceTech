import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Award,
  RefreshCw,
  Sparkles,
  Flame,
  CheckCircle,
  Tag,
  BookOpen,
  Layers,
  ArrowRight,
} from 'lucide-react';
import {
  recycleBottles,
  checkInStreak,
  redeemCoupon,
  resetRewards,
  selectRewards,
} from '../redux/rewardsSlice';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';

/**
 * UNIT VI: ISOLATED REDUX TOOLKIT SYLLABUS SHOWCASE
 * Demonstrates: configureStore, createSlice, actions, reducers, useDispatch(), and useSelector().
 */
export const ReduxDemo = () => {
  const dispatch = useDispatch();
  const rewards = useSelector(selectRewards);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-citrus-50 border border-citrus-200 text-citrus-800 text-xs font-semibold">
          <Award className="w-3.5 h-3.5 text-citrus-600" />
          <span>INT252 Unit VI Demonstration • Redux Toolkit (RTK)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Eco-Rewards & Loyalty Points (Redux Showcase)
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Demonstrates predictable global state flow using Redux Toolkit slices, actions, and selectors for customer glass bottle recycling incentives.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Interactive Redux Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Redux State Display Card */}
          <div className="bg-gradient-to-tr from-brand-700 via-emerald-600 to-citrus-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-brand-600/20 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-200 block">
                  Current Member Tier
                </span>
                <h3 className="text-2xl font-black text-white mt-0.5">{rewards.tier}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <Award className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20 text-center">
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl">
                <span className="text-2xl font-black">{rewards.points}</span>
                <span className="block text-[11px] text-emerald-200 font-medium">Eco Points</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl">
                <span className="text-2xl font-black">{rewards.bottlesRecycled}</span>
                <span className="block text-[11px] text-emerald-200 font-medium">Bottles Returned</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl">
                <span className="text-2xl font-black">{rewards.streakDays}🔥</span>
                <span className="block text-[11px] text-emerald-200 font-medium">Day Streak</span>
              </div>
            </div>
          </div>

          {/* Interactive Dispatch Actions Box */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Dispatch Redux Actions (Event Handlers)
              </h3>
              <p className="text-xs text-slate-400">
                Clicking each button invokes <code className="text-brand-700 bg-brand-50 px-1 py-0.5 rounded">dispatch(action)</code> which triggers our RTK reducer slice.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => dispatch(recycleBottles(1))}
                className="p-4 rounded-2xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-brand-700">
                    ♻️ Return 1 Glass Bottle
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +25 pts
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Calls <code className="text-slate-600 font-mono">recycleBottles(1)</code>
                </p>
              </button>

              <button
                type="button"
                onClick={() => dispatch(checkInStreak())}
                className="p-4 rounded-2xl border border-slate-200 hover:border-citrus-500 hover:bg-citrus-50/50 text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-citrus-700">
                    🔥 Daily Streak Check-in
                  </h4>
                  <span className="text-[10px] font-bold text-citrus-700 bg-citrus-50 px-2 py-0.5 rounded-full">
                    +15 pts
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Calls <code className="text-slate-600 font-mono">checkInStreak()</code>
                </p>
              </button>
            </div>

            {/* Redeem Coupon */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Redeem Points for Discount Vouchers:
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    dispatch(
                      redeemCoupon({
                        code: 'DISCOUNT-10',
                        pointsCost: 50,
                        discountPercent: 10,
                      })
                    )
                  }
                  disabled={rewards.points < 50}
                  icon={Tag}
                >
                  Redeem 10% Coupon (50 pts)
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    dispatch(
                      redeemCoupon({
                        code: 'DISCOUNT-20',
                        pointsCost: 100,
                        discountPercent: 20,
                      })
                    )
                  }
                  disabled={rewards.points < 100}
                  icon={Tag}
                >
                  Redeem 20% Coupon (100 pts)
                </Button>

                <button
                  type="button"
                  onClick={() => dispatch(resetRewards())}
                  className="text-xs text-rose-500 hover:text-rose-700 underline font-medium ml-auto"
                >
                  Reset Redux State
                </button>
              </div>
            </div>

            {/* Claimed Coupons List */}
            {rewards.claimedCoupons.length > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
                <span className="text-xs font-bold text-emerald-900 block">
                  🎉 Claimed Discount Coupons in Redux State:
                </span>
                <div className="flex flex-wrap gap-2">
                  {rewards.claimedCoupons.map((c, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-white text-emerald-800 text-xs font-mono font-bold rounded-xl border border-emerald-200"
                    >
                      {c.code} ({c.discountPercent}% OFF)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Live Redux State Inspector & Syllabus Mapping */}
        <div className="space-y-6">
          {/* Live JSON Inspector */}
          <div className="bg-slate-900 rounded-3xl p-6 text-slate-200 shadow-md space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold">
                Live Redux State Store
              </span>
              <span className="text-emerald-400 font-bold">● Synchronized</span>
            </div>
            <pre className="overflow-x-auto text-emerald-400 p-2 bg-slate-950 rounded-xl leading-relaxed text-[11px]">
              {JSON.stringify(rewards, null, 2)}
            </pre>
            <p className="text-[10px] text-slate-500 font-sans">
              State accessed using <code className="text-amber-400">useSelector(selectRewards)</code>.
            </p>
          </div>

          {/* INT252 Syllabus Comparison Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4 text-xs">
            <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>Syllabus State Architecture</span>
            </div>

            <div className="space-y-3 text-slate-600 leading-relaxed">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <strong className="text-slate-800 block">1. Local State (useState):</strong>
                Component-level forms, modal toggles, and size selectors.
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <strong className="text-slate-800 block">2. Global Context API:</strong>
                User authentication, JWT token, and custom juice box planner.
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <strong className="text-slate-800 block">3. Server State (React Query):</strong>
                Juice recipes, backend orders, and wallet balance caching.
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <strong className="text-slate-800 block">4. Redux Toolkit (RTK):</strong>
                Isolated loyalty rewards & streak counter via slices and dispatch.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReduxDemo;
