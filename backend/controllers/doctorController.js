const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/v1/doctors
const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find(
    {},
    'name specialization consultationFee isAvailable'
  ).lean();

  res.status(200).json({
    success: true,
    message: 'Doctors fetched successfully.',
    data: doctors,
    doctors,
  });
});

// PATCH /api/v1/doctors/:id
const toggleDoctorAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctor ID.',
    });
  }

  const doctor = await Doctor.findById(id);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  if (typeof req.body.isAvailable === 'boolean') {
    doctor.isAvailable = req.body.isAvailable;
  } else {
    doctor.isAvailable = !doctor.isAvailable;
  }

  await doctor.save();

  res.status(200).json({
    success: true,
    message: 'Doctor availability updated successfully.',
    data: doctor,
    doctor,
  });
});

module.exports = { getDoctors, toggleDoctorAvailability };
