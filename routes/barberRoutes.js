import express from 'express';
import { getBarbers, updateBarber } from '../controllers/barberController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getBarbers);
router.route('/:id').put(protect, admin, updateBarber);

export default router;
