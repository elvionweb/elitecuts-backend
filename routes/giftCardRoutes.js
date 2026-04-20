import express from 'express';
import { getGiftCards, getGiftCardById, createGiftCard, updateGiftCard, deleteGiftCard, validateGiftCard, purchaseGiftCard, redeemGiftCard } from '../controllers/giftCardController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/purchase', purchaseGiftCard);
router.post('/validate', validateGiftCard);
router.post('/redeem', redeemGiftCard);
router.route('/').get(protect, admin, getGiftCards).post(protect, admin, createGiftCard);
router.route('/:id').get(protect, admin, getGiftCardById).put(protect, admin, updateGiftCard).delete(protect, admin, deleteGiftCard);

export default router;
