import express from 'express';
import {
  createTicket,
  getMyTickets,
  getAllTickets,
  replyToTicket,
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  replyToFeedback,
} from '../controllers/helpdeskController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Customer endpoints
router.post('/tickets', protect, createTicket);
router.get('/tickets/my', protect, getMyTickets);
router.post('/feedback', protect, createFeedback);
router.get('/feedback/my', protect, getMyFeedback);

// Admin-only endpoints
router.get('/tickets', protect, adminOnly, getAllTickets);
router.patch('/tickets/:id/reply', protect, adminOnly, replyToTicket);
router.get('/feedback', protect, adminOnly, getAllFeedback);
router.patch('/feedback/:id/reply', protect, adminOnly, replyToFeedback);

export default router;
