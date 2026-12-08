require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed at least 3 doctors (one with isAvailable: false)
    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany([
        {
          name: 'Dr. Aarav Mehta',
          specialization: 'Cardiology',
          consultationFee: 500,
          isAvailable: true,
        },
        {
          name: 'Dr. Priya Nair',
          specialization: 'Dermatology',
          consultationFee: 400,
          isAvailable: true,
        },
        {
          name: 'Dr. Vikram Patel',
          specialization: 'Orthopedics',
          consultationFee: 600,
          isAvailable: false,
        },
        {
          name: 'Dr. Sneha Sharma',
          specialization: 'Pediatrics',
          consultationFee: 350,
          isAvailable: true,
        },
      ]);
      console.log('Seeded 4 doctors (1 unavailable).');
    } else {
      console.log(`Doctors collection already has ${doctorCount} records.`);
    }

    // Seed a doctor login account (role: 'doctor') as per Task 3 hint
    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user account: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor user account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
