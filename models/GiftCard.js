import mongoose from 'mongoose';

const giftCardSchema = mongoose.Schema({
    code: { type: String, required: true, unique: true },
    value: { type: Number, required: true },
    used: { type: Boolean, default: false },
    purchasedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const GiftCard = mongoose.model('GiftCard', giftCardSchema);
export default GiftCard;
