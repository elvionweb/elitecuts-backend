import asyncHandler from 'express-async-handler';
import Barber from '../models/Barber.js';

export const getBarbers = asyncHandler(async (req, res) => {
    const barbers = await Barber.find({});
    res.json(barbers);
});

export const updateBarber = asyncHandler(async (req, res) => {
    const barber = await Barber.findById(req.params.id);
    
    if (barber) {
        barber.name = req.body.name || barber.name;
        barber.title = req.body.title || barber.title;
        barber.specialties = req.body.specialties || barber.specialties;
        barber.available = req.body.available !== undefined ? req.body.available : barber.available;
        barber.rating = req.body.rating !== undefined ? req.body.rating : barber.rating;
        
        const updatedBarber = await barber.save();
        res.json(updatedBarber);
    } else {
        res.status(404);
        throw new Error('Barber not found');
    }
});
