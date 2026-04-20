import asyncHandler from 'express-async-handler';
import LoyaltyPoints from '../models/LoyaltyPoints.js';

export const getLoyaltyPoints = asyncHandler(async (req, res) => {
    const loyaltyPoints = await LoyaltyPoints.findOne({ user: req.user._id });
    res.json(loyaltyPoints || { points: 0, history: [] });
});

export const addLoyaltyPoints = asyncHandler(async (req, res) => {
    const { points, action } = req.body;

    let loyaltyRecord = await LoyaltyPoints.findOne({ user: req.user._id });

    if (!loyaltyRecord) {
        loyaltyRecord = new LoyaltyPoints({
            user: req.user._id,
            points,
            history: [{ action, points }]
        });
    } else {
        loyaltyRecord.points += points;
        loyaltyRecord.history.push({ action, points });
    }

    const updatedPoints = await loyaltyRecord.save();
    res.status(201).json(updatedPoints);
});

export const redeemPoints = asyncHandler(async (req, res) => {
    let loyaltyRecord = await LoyaltyPoints.findOne({ user: req.user._id });

    if (!loyaltyRecord || loyaltyRecord.points < 100) {
        res.status(400);
        throw new Error('Not enough points to redeem');
    }

    loyaltyRecord.points -= 100;
    loyaltyRecord.history.push({ action: 'Redeemed for ₦1,000 discount', points: -100 });

    const updatedPoints = await loyaltyRecord.save();
    res.status(200).json(updatedPoints);
});
