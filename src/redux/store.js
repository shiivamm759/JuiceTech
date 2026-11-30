import { configureStore } from '@reduxjs/toolkit';
import rewardsReducer from './rewardsSlice.js';

/**
 * UNIT VI: REDUX TOOLKIT STORE CONFIGURATION
 * Configures the central Redux store with reducers.
 */
export const store = configureStore({
  reducer: {
    rewards: rewardsReducer,
  },
});

export default store;
