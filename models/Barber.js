import mongoose from 'mongoose';

const barberSchema = mongoose.Schema({
    name: { type: String, required: true },
    title: { type: String, required: true },
    specialties: [{ type: String }],
    image: { type: String, default: '👤' },
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 },
    available: { type: Boolean, default: true }
}, {
    timestamps: true
});

export default mongoose.model('Barber', barberSchema);
