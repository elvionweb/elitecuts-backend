import mongoose from 'mongoose';

const appointmentSchema = mongoose.Schema({
    clientName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    barber: { type: String, required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
    reminderSent: { type: Boolean, default: false },
    giftCardUsed: { type: mongoose.Schema.Types.ObjectId, ref: 'GiftCard' },
}, { timestamps: true });

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
