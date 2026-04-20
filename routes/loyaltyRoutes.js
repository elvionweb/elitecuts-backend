import express from 'express';
import { getLoyaltyPoints, addLoyaltyPoints, redeemPoints } from '../controllers/loyaltyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/mine').get(protect, getLoyaltyPoints);
router.route('/redeem').post(protect, redeemPoints);
router.route('/').get(protect, getLoyaltyPoints).post(protect, addLoyaltyPoints);

export default router;
