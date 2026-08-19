const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Category = require('../models/Category');
const Event = require('../models/Event');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Create Admin User if not exists
    let admin = await User.findOne({ email: 'admin@eventpulse.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Super Admin',
        email: 'admin@eventpulse.com',
        password: 'AdminPassword123!',
        role: 'admin',
      });
      console.log('Admin user seeded.');
    }

    // Create Category if not exists
    let category = await Category.findOne({ name: 'Technology' });
    if (!category) {
      category = await Category.create({ name: 'Technology', description: 'Tech events and workshops' });
      console.log('Category seeded.');
    }

    // Create Event if not exists
    const eventExists = await Event.findOne({ name: 'Node.js Summit 2026' });
    if (!eventExists) {
      await Event.create({
        name: 'Node.js Summit 2026',
        description: 'Deep dive into backend architecture and performance.',
        city: 'Cairo',
        date: new Date('2026-09-15'),
        capacity: 100,
        category: category._id,
      });
      console.log('Event seeded.');
    }

    console.log('Seeding completed idempotently!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();