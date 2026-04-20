import nodemailer from 'nodemailer';
import Appointment from '../models/Appointment.js';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const startReminderJob = () => {
    // Run every 1 hour
    setInterval(async () => {
        try {
            console.log('Running reminder cron job...');
            
            // Find appointments within next 24 hours that haven't had a reminder sent
            const now = new Date();
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            
            const appointments = await Appointment.find({
                date: {
                    $gte: now,
                    $lt: tomorrow
                },
                status: 'confirmed',
                reminderSent: false
            }).populate('service');

            for (let appointment of appointments) {
                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: appointment.email,
                    subject: 'Reminder: Upcoming Appointment at EliteCuts',
                    html: `
                        <h2>Appointment Reminder</h2>
                        <p>Hi ${appointment.clientName},</p>
                        <p>This is a reminder for your upcoming appointment:</p>
                        <ul>
                            <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
                            <li><strong>Time:</strong> ${appointment.timeSlot}</li>
                            <li><strong>Service:</strong> ${appointment.service?.name || 'Service'}</li>
                            <li><strong>Barber:</strong> ${appointment.barber}</li>
                        </ul>
                        <p>If you need to reschedule or cancel, please log in to your dashboard at EliteCuts.</p>
                        <p>Best regards,<br>EliteCuts Team</p>
                    `
                };

                await transporter.sendMail(mailOptions);
                console.log(`Reminder email sent to ${appointment.email}`);
                
                appointment.reminderSent = true;
                await appointment.save();
            }
        } catch (error) {
            console.error('Error running reminder job:', error);
        }
    }, 60 * 60 * 1000);
};

export default startReminderJob;
