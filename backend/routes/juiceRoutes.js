import express from 'express';
import {
  getJuices,
  getJuiceById,
  createJuice,
  updateJuice,
  deleteJuice,
} from '../controllers/juiceController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getJuices);
router.get('/:id', getJuiceById);
router.post('/', protect, adminOnly, createJuice);
router.put('/:id', protect, adminOnly, updateJuice);
router.delete('/:id', protect, adminOnly, deleteJuice);

export default router;
