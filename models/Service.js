import mongoose from 'mongoose';

const serviceSchema = mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String, required: true },
    duration: { type: Number, required: true }, // in minutes
    category: { type: String, enum: ['men', 'women', 'kids'], required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Service = mongoose.model('Service', serviceSchema);
export default Service;
