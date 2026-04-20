import mongoose from 'mongoose';

const waitlistSchema = mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    date: { type: Date, required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true }
}, { timestamps: true });

const Waitlist = mongoose.model('Waitlist', waitlistSchema);
export default Waitlist;
