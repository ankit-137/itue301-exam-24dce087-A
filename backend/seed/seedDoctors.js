const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');

dotenv.config();

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Asha Patel',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Shah',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Mehta',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: false,
  },
];

async function seedDoctors() {
  await connectDB();

  let insertedCount = 0;

  for (const doc of SAMPLE_DOCTORS) {
    const existing = await Doctor.findOne({ name: doc.name });
    if (!existing) {
      await Doctor.create(doc);
      insertedCount += 1;
    }
  }

  console.log(`Seed complete. Added ${insertedCount} new doctor(s).`);
  await mongoose.disconnect();
}

seedDoctors().catch((error) => {
  console.error('Failed to seed doctors:', error.message);
  process.exit(1);
});
