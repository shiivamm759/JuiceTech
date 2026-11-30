import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Juice from './models/Juice.js';
import Subscription from './models/Subscription.js';
import Order from './models/Order.js';
import Transaction from './models/Transaction.js';
import { mockJuices, mockUsers } from './controllers/mockStore.js';

dotenv.config();

const seedData = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/juicetech';
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB for database seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Juice.deleteMany();
    await Subscription.deleteMany();
    await Order.deleteMany();
    await Transaction.deleteMany();
    console.log('🧹 Purged existing collections.');

    // Seed users with bcrypt hashed passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const studentPassword = await bcrypt.hash('student123', salt);

    const createdUsers = await User.insertMany([
      {
        name: 'Admin Manager',
        email: 'admin@juicetech.com',
        password: adminPassword,
        role: 'admin',
        phone: '+91 98765 43210',
        walletBalance: 2500,
        address: { street: 'JuiceTech HQ, GT Road', city: 'Phagwara', state: 'Punjab', pincode: '144411' },
      },
      {
        name: 'Shivam Sharma',
        email: 'student@juicetech.com',
        password: studentPassword,
        role: 'customer',
        phone: '+91 98123 45678',
        walletBalance: 850,
        address: { street: 'LPU Hostel Block 3', city: 'Phagwara', state: 'Punjab', pincode: '144411' },
      },
    ]);
    console.log(`👤 Seeded ${createdUsers.length} users (Admin & Student).`);

    // Seed juices
    const juicesToInsert = mockJuices.map(({ _id, ...rest }) => rest);
    const createdJuices = await Juice.insertMany(juicesToInsert);
    console.log(`🍹 Seeded ${createdJuices.length} cold-pressed juice products.`);

    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
