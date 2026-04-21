import express from 'express';
import { 
    createAppointment, 
    getAvailableSlots, 
    getUserAppointments, 
    cancelAppointment, 
    rescheduleAppointment, 
    getAllAppointments, 
    updateAppointmentStatus,
    joinWaitlist,
    getWalkInStatus
} from '../controllers/appointmentController.js';
import { protect, admin, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', optionalAuth, createAppointment); // Public, guest booking allowed conditionally inside controller
router.get('/slots', getAvailableSlots); 
router.get('/walkin-status', getWalkInStatus);
router.post('/waitlist', joinWaitlist);

router.get('/mine', protect, getUserAppointments);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/reschedule', protect, rescheduleAppointment);

router.get('/', protect, admin, getAllAppointments);
router.put('/:id/status', protect, admin, updateAppointmentStatus);

export default router;
