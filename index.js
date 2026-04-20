import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import startReminderJob from './jobs/reminderJob.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import giftCardRoutes from './routes/giftCardRoutes.js';
import loyaltyRoutes from './routes/loyaltyRoutes.js';
import productRoutes from './routes/productRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import barberRoutes from './routes/barberRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import Barber from './models/Barber.js';

dotenv.config();

connectDB();
startReminderJob();

const seedBarbers = async () => {
    try {
        const count = await Barber.countDocuments();
        if (count === 0) {
            await Barber.insertMany([
                { name: "James \"The Blade\"", title: "Fade Specialist", specialties: ["Fade", "Beard Design"], rating: 4.9, reviews: 142, image: "/c2c.jpeg" },
                { name: "Marcus Stylez", title: "Classic & Beards", specialties: ["Classic Cut", "Kids Cut"], rating: 4.8, reviews: 98, image: "/c2c1.jpeg" },
                { name: "Tony Sharp", title: "All-Rounder", specialties: ["Women Fade", "Hair Design"], rating: 4.7, reviews: 76, image: "/c2c2.jpeg" }
            ]);
            console.log("Barbers seeded successfully");
        }
    } catch (e) {
        console.error("Failed to seed barbers", e);
    }
};

seedBarbers();

const app = express();

app.use(cors({
    origin: [process.env.CLIENT_URL, 'http://localhost:5173', 'https://elitecut.vercel.app'].filter(Boolean),
    credentials: true
}));
app.use(express.json());

// Main Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/giftcards', giftCardRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/barbers', barberRoutes);
app.use('/api/chat', chatRoutes);

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
