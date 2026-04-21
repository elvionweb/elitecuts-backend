import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';
import Appointment from '../models/Appointment.js';
import LoyaltyPoints from '../models/LoyaltyPoints.js';
import Waitlist from '../models/Waitlist.js';
import GiftCard from '../models/GiftCard.js';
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

const sendMailWrapper = async (options) => {
    try {
        await transporter.sendMail(options);
    } catch (e) {
        console.error('Email send failed:', e);
    }
};

export const getAvailableSlots = asyncHandler(async (req, res) => {
    const { date, barber } = req.query;
    if (!date || !barber) {
        res.status(400);
        throw new Error('Date and barber are required');
    }

    const queryDate = new Date(date);
    const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

    const dayOfWeek = startOfDay.getDay();
    if (dayOfWeek === 0) {
        // Sunday
        return res.json([]);
    }

    const appointments = await Appointment.find({
        barber,
        date: { $gte: startOfDay, $lte: endOfDay },
        status: { $ne: 'cancelled' }
    });

    const bookedSlots = appointments.map(app => app.timeSlot);
    
    // 9am to 6pm, 30 min intervals
    const allSlots = [
        "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", 
        "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", 
        "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", 
        "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", 
        "05:00 PM", "05:30 PM"
    ];

    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
    res.json(availableSlots);
});

export const createAppointment = asyncHandler(async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({ success: false, message: 'Database connection is temporarily unavailable. Please try again later.' });
        }

        const { clientName, phone, email, service, barber, date, timeSlot, giftCode } = req.body;

        if (!clientName || !phone || !email || !service || !barber || !date || !timeSlot) {
            return res.status(400).json({ success: false, message: 'All booking fields are required.' });
        }

        const queryDate = new Date(date);
        if (isNaN(queryDate.getTime())) {
            return res.status(400).json({ success: false, message: 'Invalid date provided.' });
        }

        const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

        const existingSlot = await Appointment.findOne({
            barber,
            timeSlot,
            date: { $gte: startOfDay, $lte: endOfDay },
            status: { $ne: 'cancelled' }
        });

        if (existingSlot) {
            return res.status(400).json({ success: false, message: 'Time slot is already booked for this barber' });
        }

        // Gift Card Checking
        let usedGiftCardRef = null;
        if (giftCode) {
            const giftCardDocument = await GiftCard.findOne({ code: giftCode });
            if (giftCardDocument && !giftCardDocument.used) {
                giftCardDocument.used = true;
                await giftCardDocument.save();
                usedGiftCardRef = giftCardDocument._id;
            } else {
                return res.status(400).json({ success: false, message: 'Invalid or already used gift card code' });
            }
        }

        const appointment = new Appointment({
            clientName, phone, email, service, barber, date, timeSlot, status: 'confirmed', giftCardUsed: usedGiftCardRef
        });
        
        const createdAppointment = await appointment.save();

        // Reward Loyalty Points if logged in
        if (req.user) {
            let loyaltyRecord = await LoyaltyPoints.findOne({ user: req.user._id });
            if (!loyaltyRecord) {
                loyaltyRecord = new LoyaltyPoints({ user: req.user._id, points: 10, history: [{ action: 'Booking', points: 10 }] });
            } else {
                loyaltyRecord.points += 10;
                loyaltyRecord.history.push({ action: 'Booking', points: 10 });
            }
            await loyaltyRecord.save();
        }

        await sendMailWrapper({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Booking Confirmation - EliteCuts',
            html: `<h2>Booking Confirmed</h2>
                   <p>Hi ${clientName}, your appointment is confirmed!</p>
                   <ul>
                       <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
                       <li><strong>Time:</strong> ${timeSlot}</li>
                       <li><strong>Barber:</strong> ${barber}</li>
                   </ul>
                   <p>Thanks for choosing EliteCuts!</p>`
        });

        res.status(201).json({ success: true, message: 'Booking confirmed successfully', data: createdAppointment });
    } catch (error) {
        console.error("Booking Error:", error);
        res.status(500).json({ success: false, message: 'Failed to complete booking. Please try again later.', error: error.message });
    }
});

export const getUserAppointments = asyncHandler(async (req, res) => {
    const appointments = await Appointment.find({ email: req.user.email }).populate('service', 'name price');
    res.json(appointments);
});

export const cancelAppointment = asyncHandler(async (req, res) => {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
        res.status(404);
        throw new Error('Appointment not found');
    }

    if (req.user.role !== 'admin' && req.user.email !== appointment.email) {
        res.status(403);
        throw new Error('Not authorized to cancel this appointment');
    }

    appointment.status = 'cancelled';
    await appointment.save();

    await sendMailWrapper({
        from: process.env.EMAIL_USER,
        to: appointment.email,
        subject: 'Appointment Cancelled - EliteCuts',
        html: `<h2>Appointment Cancelled</h2><p>Hi ${appointment.clientName}, your appointment on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been cancelled.</p>`
    });

    res.json({ message: 'Appointment cancelled successfully' });
});

export const rescheduleAppointment = asyncHandler(async (req, res) => {
    const { newDate, newTimeSlot } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
        res.status(404);
        throw new Error('Appointment not found');
    }

    if (req.user.role !== 'admin' && req.user.email !== appointment.email) {
        res.status(403);
        throw new Error('Not authorized to reschedule this appointment');
    }

    const queryDate = new Date(newDate);
    const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

    const existingSlot = await Appointment.findOne({
        barber: appointment.barber,
        timeSlot: newTimeSlot,
        date: { $gte: startOfDay, $lte: endOfDay },
        status: { $ne: 'cancelled' }
    });

    if (existingSlot && existingSlot._id.toString() !== appointment._id.toString()) {
        res.status(400);
        throw new Error('Selected time slot is not available');
    }

    appointment.date = queryDate;
    appointment.timeSlot = newTimeSlot;
    await appointment.save();

    await sendMailWrapper({
        from: process.env.EMAIL_USER,
        to: appointment.email,
        subject: 'Appointment Rescheduled - EliteCuts',
        html: `<h2>Appointment Rescheduled</h2><p>Hi ${appointment.clientName}, your appointment has been moved to ${new Date(queryDate).toLocaleDateString()} at ${newTimeSlot}.</p>`
    });

    res.json(appointment);
});

export const getAllAppointments = asyncHandler(async (req, res) => {
    const { date, status, barber } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (barber) filter.barber = barber;
    if (date) {
        const queryDate = new Date(date);
        filter.date = {
            $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
            $lte: new Date(queryDate.setHours(23, 59, 59, 999))
        };
    }

    const appointments = await Appointment.find(filter).populate('service', 'name price');
    res.json(appointments);
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (appointment) {
        appointment.status = status;
        const updated = await appointment.save();
        res.json(updated);
    } else {
        res.status(404);
        throw new Error('Appointment not found');
    }
});

export const joinWaitlist = asyncHandler(async (req, res) => {
    const { name, phone, email, date, service } = req.body;
    const waitlist = new Waitlist({ name, phone, email, date, service });
    await waitlist.save();
    res.status(201).json({ message: "Joined waitlist successfully" });
});

export const getWalkInStatus = asyncHandler(async (req, res) => {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0,0,0,0));
    const endOfToday = new Date(today.setHours(23,59,59,999));

    // The logic requested: count appointments for today, if < 6 return available.
    // Assuming 6 per barber, we can check globally or per barber.
    // But since it just says "count appointments for today, if < 6 return...", let's just do a simple aggregation or count.
    // Wait, "WalkInBadge: fully booked threshold is 6 appointments in one day per barber"
    
    // Let's get distinct barbers first or just aggregate grouped by barber.
    const counts = await Appointment.aggregate([
        { $match: { date: { $gte: startOfToday, $lte: endOfToday }, status: { $ne: 'cancelled' } } },
        { $group: { _id: "$barber", count: { $sum: 1 } } }
    ]);
    
    // We assume there are 3 barbers.
    // If any barber has < 6 appointments today, walk-ins are welcome.
    let available = false;
    
    // If no appointments at all today or less than 3 groups (some barbers have 0)
    if (counts.length < 3) {
        available = true;
    } else {
        // Check if any barber in the group has < 6
        available = counts.some(barberStats => barberStats.count < 6);
    }

    if (available) {
        res.json({ available: true, message: "Walk-ins welcome today!" });
    } else {
        res.json({ available: false, message: "Fully booked — please book online" });
    }
});
