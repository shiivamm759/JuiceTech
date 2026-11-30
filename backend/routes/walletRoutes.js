import express from 'express';
import { getWalletData, addFunds } from '../controllers/walletController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getWalletData);
router.post('/credit', protect, addFunds);

export default router;
