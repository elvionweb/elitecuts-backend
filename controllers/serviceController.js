import asyncHandler from 'express-async-handler';
import Service from '../models/Service.js';

export const getServices = asyncHandler(async (req, res) => {
    const services = await Service.find({});
    res.json(services);
});

export const getServiceById = asyncHandler(async (req, res) => {
    const service = await Service.findById(req.params.id);
    if (service) {
        res.json(service);
    } else {
        res.status(404);
        throw new Error('Service not found');
    }
});

export const createService = asyncHandler(async (req, res) => {
    const { name, price, description, duration, category } = req.body;
    
    const service = new Service({
        name, price, description, duration, category
    });
    
    const createdService = await service.save();
    res.status(201).json(createdService);
});

export const updateService = asyncHandler(async (req, res) => {
    const { name, price, description, duration, category, isActive } = req.body;

    const service = await Service.findById(req.params.id);

    if (service) {
        service.name = name || service.name;
        service.price = price || service.price;
        service.description = description || service.description;
        service.duration = duration || service.duration;
        service.category = category || service.category;
        service.isActive = isActive ?? service.isActive;

        const updatedService = await service.save();
        res.json(updatedService);
    } else {
        res.status(404);
        throw new Error('Service not found');
    }
});

export const deleteService = asyncHandler(async (req, res) => {
    const service = await Service.findById(req.params.id);

    if (service) {
        await service.deleteOne();
        res.json({ message: 'Service removed' });
    } else {
        res.status(404);
        throw new Error('Service not found');
    }
});
