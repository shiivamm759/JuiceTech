import express from 'express';
import {
  createSubscription,
  getMySubscriptions,
  updateSubscriptionStatus,
  getAllSubscriptions,
} from '../controllers/subController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createSubscription);
router.get('/my', protect, getMySubscriptions);
router.patch('/:id/status', protect, updateSubscriptionStatus);
router.get('/', protect, adminOnly, getAllSubscriptions);

export default router;
