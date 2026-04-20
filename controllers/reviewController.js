import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';

export const getReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({ approved: true });
    res.json(reviews);
});

export const getAllReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({});
    res.json(reviews);
});

export const getReviewById = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (review) {
        res.json(review);
    } else {
        res.status(404);
        throw new Error('Review not found');
    }
});

export const createReview = asyncHandler(async (req, res) => {
    const { clientName, rating, review } = req.body;

    const newReview = new Review({
        clientName, rating, review, approved: false
    });

    const createdReview = await newReview.save();
    res.status(201).json(createdReview);
});

export const approveReview = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (review) {
        review.approved = true;
        const updatedReview = await review.save();
        res.json(updatedReview);
    } else {
        res.status(404);
        throw new Error('Review not found');
    }
});

export const updateReview = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (review) {
        review.approved = req.body.approved ?? review.approved;
        const updatedReview = await review.save();
        res.json(updatedReview);
    } else {
        res.status(404);
        throw new Error('Review not found');
    }
});

export const deleteReview = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (review) {
        await review.deleteOne();
        res.json({ message: 'Review removed' });
    } else {
        res.status(404);
        throw new Error('Review not found');
    }
});
