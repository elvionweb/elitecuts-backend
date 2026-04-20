import mongoose from 'mongoose';

const loyaltyPointsSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    points: { type: Number, default: 0 },
    history: [{
        action: { type: String, required: true },
        points: { type: Number, required: true },
        date: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

const LoyaltyPoints = mongoose.model('LoyaltyPoints', loyaltyPointsSchema);
export default LoyaltyPoints;
