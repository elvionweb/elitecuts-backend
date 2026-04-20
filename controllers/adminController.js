import asyncHandler from 'express-async-handler';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';

export const getAdminStats = asyncHandler(async (req, res) => {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0,0,0,0));
    const endOfToday = new Date(today.setHours(23,59,59,999));

    const totalClients = await User.countDocuments({ role: 'client' });
    
    const pendingCount = await Appointment.countDocuments({ status: 'pending' });

    const todayBookings = await Appointment.countDocuments({ 
        date: { $gte: startOfToday, $lte: endOfToday } 
    });

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthlyAppointments = await Appointment.find({
        date: { $gte: startOfMonth },
        status: 'completed'
    }).populate('service', 'price');
    
    const totalRevenueThisMonth = monthlyAppointments.reduce((acc, app) => acc + (app.service?.price || 0), 0);

    const last7Days = [];
    for(let i=6; i>=0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStart = new Date(d.setHours(0,0,0,0));
        const dayEnd = new Date(d.setHours(23,59,59,999));
        
        const count = await Appointment.countDocuments({ date: { $gte: dayStart, $lte: dayEnd } });
        
        last7Days.push({
            date: d.toLocaleDateString('en-US', { weekday: 'short' }),
            bookings: count
        });
    }

    res.json({
        totalClients,
        pendingCount,
        totalBookingsToday: todayBookings,
        totalRevenueThisMonth,
        bookingsLast7Days: last7Days
    });
});
