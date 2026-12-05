import { createSlice } from '@reduxjs/toolkit';

/**
 * UNIT VI: REDUX TOOLKIT SLICE ARCHITECTURE
 * Demonstrates: createSlice, immutable state updates via Immer, actions, and selectors.
 * Use-case: Student Eco-Rewards & Loyalty points for bottle recycling and streak rewards.
 */

const initialState = {
  points: 120, // Starting bonus points
  bottlesRecycled: 4,
  streakDays: 6,
  claimedCoupons: [],
  tier: 'Green Sprout', // 'Green Sprout' | 'Juice Enthusiast' | 'Wellness Master'
};

const rewardsSlice = createSlice({
  name: 'rewards',
  initialState,
  reducers: {
    // Action 1: Add recycling points
    recycleBottles: (state, action) => {
      const bottleCount = action.payload || 1;
      state.bottlesRecycled += bottleCount;
      state.points += bottleCount * 25; // 25 eco-points per glass bottle returned

      // Derive Tier
      if (state.points >= 500) state.tier = 'Wellness Master';
      else if (state.points >= 250) state.tier = 'Juice Enthusiast';
    },

    // Action 2: Daily streak check-in
    checkInStreak: (state) => {
      state.streakDays += 1;
      state.points += 15; // 15 points daily check-in
    },

    // Action 3: Claim a discount coupon
    redeemCoupon: (state, action) => {
      const { code, pointsCost, discountPercent } = action.payload;
      if (state.points >= pointsCost) {
        state.points -= pointsCost;
        state.claimedCoupons.push({
          code,
          discountPercent,
          claimedAt: new Date().toLocaleDateString(),
        });
      }
    },

    // Action 4: Redeem Eco Points for wallet credits or juice purchases (1 pt = ₹1)
    redeemPointsForPurchase: (state, action) => {
      const amount = Number(action.payload) || 0;
      if (amount > 0 && state.points >= amount) {
        state.points -= amount;
        if (state.points >= 500) state.tier = 'Eco Legend';
        else if (state.points >= 250) state.tier = 'Forest Guardian';
        else state.tier = 'Green Sprout';
      }
    },

    // Action 5: Reset rewards (for demo test)
    resetRewards: () => initialState,
  },
});

export const {
  recycleBottles,
  checkInStreak,
  redeemCoupon,
  redeemPointsForPurchase,
  resetRewards,
} = rewardsSlice.actions;

// Redux Selectors
export const selectRewards = (state) => state.rewards;
export const selectPoints = (state) => state.rewards.points;
export const selectTier = (state) => state.rewards.tier;

export default rewardsSlice.reducer;
