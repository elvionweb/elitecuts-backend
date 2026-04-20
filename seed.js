import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Service from './models/Service.js';
import User from './models/User.js';

dotenv.config();

connectDB();

const services = [
    { name: "Classic Haircut", price: 5000, description: "Clean, sharp, professional cut.", duration: 30, category: 'men' },
    { name: "Fade Cut", price: 6000, description: "Modern fade with precision.", duration: 30, category: 'men' },
    { name: "Beard Trim", price: 3000, description: "Sharp beard shaping & lining.", duration: 15, category: 'men' },
    { name: "Kids Cut", price: 4000, description: "Comfortable, stylish kids haircut.", duration: 30, category: 'kids' },
    { name: "Women Classic Haircut", price: 6000, description: "Clean and sharp for women.", duration: 30, category: 'women' },
    { name: "Women Fade Cut", price: 5000, description: "Modern fade with precision for women", duration: 30, category: 'women' },
    { name: "Women Shaving", price: 4000, description: "Comfortable Shaving.", duration: 15, category: 'women' },
    { name: "Kids Shaving", price: 2000, description: "stylish for kids.", duration: 15, category: 'kids' },
];

const importData = async () => {
    try {
        await Service.deleteMany();
        await User.deleteMany();

        await Service.insertMany(services);

        const adminUser = new User({
            name: 'Admin',
            email: 'admin@elitecuts.com',
            phone: '0000000000',
            password: 'elitecuts2024',
            role: 'admin'
        });

        await adminUser.save();

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

importData();
