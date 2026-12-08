const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');
const { normalizeToMidnightUTC } = require('../utils/normalizeDate');

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

// POST /api/v1/appointments
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  const doctor = await Doctor.findById(doctorId);

  if (!doctor) {
    return res.status(400).json({
      success: false,
      message: 'Selected doctor does not exist.',
    });
  }

  if (!doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Selected doctor is currently unavailable.',
    });
  }

  // Normalize appointment day to midnight UTC so same-day bookings match consistently
  const normalizedDate = normalizeToMidnightUTC(date);

  const existingBooking = await Appointment.findOne({
    doctorId,
    date: normalizedDate,
    timeSlot,
    status: { $ne: 'cancelled' },
  });

  if (existingBooking) {
    return res.status(409).json({
      success: false,
      message: 'This time slot is already taken for the selected doctor.',
    });
  }

  // Always compute appointment fee on the server from doctor's consultationFee
  const fee =
    visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

  let appointment;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      appointment = await Appointment.create({
        appointmentNo: generateAppointmentNo(),
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });
      break;
    } catch (error) {
      // Retry only if server-generated appointmentNo collided
      if (error.code === 11000 && error.keyPattern?.appointmentNo && attempt < 2) {
        continue;
      }
      throw error;
    }
  }

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully.',
    data: appointment,
    appointment,
    appointmentNo: appointment.appointmentNo,
  });
});

// GET /api/v1/appointments/my
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', 'name specialization')
    .sort({ date: -1, timeSlot: 1 });

  res.status(200).json({
    success: true,
    message: 'Appointments fetched successfully.',
    data: appointments,
    appointments,
  });
});

// PATCH /api/v1/appointments/:id/cancel
const cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (String(appointment.patientId) !== String(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: you can only cancel your own appointments.',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled.',
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  res.status(200).json({
    success: true,
    message: 'Appointment cancelled successfully.',
    data: appointment,
    appointment,
  });
});

// PATCH /api/v1/appointments/:id/status
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  const nextAllowedStatus = NEXT_STATUS[appointment.status];

  if (!nextAllowedStatus) {
    return res.status(400).json({
      success: false,
      message: `Cannot update status of a ${appointment.status} appointment.`,
    });
  }

  if (req.body.status && req.body.status !== nextAllowedStatus) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition from ${appointment.status} to ${req.body.status}. Next allowed status is ${nextAllowedStatus}.`,
    });
  }

  appointment.status = nextAllowedStatus;
  await appointment.save();

  res.status(200).json({
    success: true,
    message: 'Appointment status updated successfully.',
    data: appointment,
    appointment,
  });
});

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
