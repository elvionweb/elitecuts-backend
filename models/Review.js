import mongoose from 'mongoose';

const reviewSchema = mongoose.Schema({
    clientName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true },
    approved: { type: Boolean, default: false },
}, { timestamps: true });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
