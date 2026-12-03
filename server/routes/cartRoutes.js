import express from 'express';
import {
  clearCart,
  getCart,
  removeCartItem,
  syncCart,
  upsertCartItem
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getCart).post(upsertCartItem).delete(clearCart);
router.post('/sync', syncCart);
router.delete('/:productId', removeCartItem);

export default router;
