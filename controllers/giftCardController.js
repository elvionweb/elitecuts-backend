import asyncHandler from 'express-async-handler';
import GiftCard from '../models/GiftCard.js';
import { v4 as uuidv4 } from 'uuid';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const purchaseGiftCard = asyncHandler(async (req, res) => {
    const { value, recipientName, recipientEmail } = req.body;
    
    // Generate unique 12-char alphanumeric code
    const rawCode = uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase();

    const giftCard = new GiftCard({
        code: rawCode,
        value,
        purchasedBy: req.user ? req.user._id : undefined
    });

    const createdGiftCard = await giftCard.save();

    // Send code to buyer's email (as if they bought it)
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: recipientEmail,
            subject: 'Your EliteCuts Gift Card',
            html: `<h2>Hi ${recipientName},</h2>
                   <p>Here is your digital gift card valued at ₦${value}:</p>
                   <h3><strong>${rawCode}</strong></h3>
                   <p>Use this code during booking checkout. Enjoy!</p>`
        });
    } catch (e) {
        console.error('Failed to send gift card email', e);
    }

    res.status(201).json({ message: 'Gift card purchased successfully', code: rawCode });
});

export const getGiftCards = asyncHandler(async (req, res) => {
    const giftCards = await GiftCard.find({}).populate('purchasedBy', 'name email');
    res.json(giftCards);
});

export const getGiftCardById = asyncHandler(async (req, res) => {
    const giftCard = await GiftCard.findById(req.params.id);
    if (giftCard) {
        res.json(giftCard);
    } else {
        res.status(404);
        throw new Error('GiftCard not found');
    }
});

export const createGiftCard = asyncHandler(async (req, res) => {
    const { value } = req.body;
    const giftCard = new GiftCard({
        code: uuidv4().substring(0, 12).toUpperCase(),
        value,
        purchasedBy: req.user ? req.user._id : undefined
    });

    const createdGiftCard = await giftCard.save();
    res.status(201).json(createdGiftCard);
});

export const updateGiftCard = asyncHandler(async (req, res) => {
    const giftCard = await GiftCard.findById(req.params.id);

    if (giftCard) {
        giftCard.used = req.body.used ?? giftCard.used;
        const updatedGiftCard = await giftCard.save();
        res.json(updatedGiftCard);
    } else {
        res.status(404);
        throw new Error('GiftCard not found');
    }
});

export const validateGiftCard = asyncHandler(async (req, res) => {
    const { code } = req.body;
    const giftCard = await GiftCard.findOne({ code });

    if (!giftCard) {
        res.status(404);
        throw new Error('Invalid gift card code');
    }

    if (giftCard.used) {
        res.status(400);
        throw new Error('This gift card has already been used');
    }

    res.json({ valid: true, value: giftCard.value, id: giftCard._id });
});

export const redeemGiftCard = asyncHandler(async (req, res) => {
    const { code } = req.body;
    const giftCard = await GiftCard.findOne({ code });
    if (!giftCard) return res.status(404).json({ message: "Invalid gift card" });
    if (giftCard.used) return res.status(400).json({ message: "Gift card already used" });
    
    giftCard.used = true;
    await giftCard.save();
    res.json({ message: "Gift card redeemed" });
});

export const deleteGiftCard = asyncHandler(async (req, res) => {
    const giftCard = await GiftCard.findById(req.params.id);

    if (giftCard) {
        await giftCard.deleteOne();
        res.json({ message: 'GiftCard removed' });
    } else {
        res.status(404);
        throw new Error('GiftCard not found');
    }
});
