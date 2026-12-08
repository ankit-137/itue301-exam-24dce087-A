const errorHandler = (err, req, res, next) => {
  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Handle invalid MongoDB ObjectId / Cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path === '_id' ? 'resource ID' : err.path}`,
    });
  }

  // Handle MongoDB duplicate-key errors
  if (err.code === 11000) {
    const keyFields = Object.keys(err.keyPattern || {});
    let message = 'This record already exists.';

    if (keyFields.includes('email')) {
      message = 'Email is already registered.';
    } else if (keyFields.includes('appointmentNo')) {
      message = 'Appointment number already exists.';
    } else if (
      keyFields.includes('doctorId') &&
      keyFields.includes('date') &&
      keyFields.includes('timeSlot')
    ) {
      message = 'This time slot is already taken for the selected doctor.';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Log diagnostic message on server without exposing internals or stack trace to client
  console.error('Server error:', err.message);

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 ? 'Internal server error.' : err.message || 'Request failed.';

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
