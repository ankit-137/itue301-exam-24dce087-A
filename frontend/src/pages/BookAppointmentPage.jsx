import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState('');

  // Controlled form inputs
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorError('');

      try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        if (!response.ok) {
          throw new Error('Failed to load doctors');
        }
        const data = await response.json();
        const doctorList = Array.isArray(data) ? data : data.doctors || [];

        if (isMounted) {
          setDoctors(doctorList);
        }
      } catch (error) {
        if (isMounted) {
          setDoctorError('Unable to load doctor list. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  // Derive payable fee during render instead of storing it in state
  const selectedDoctor = doctors.find(
    (doc) => String(doc._id || doc.id || doc.name) === doctor
  );
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setBookingError('');
    setBookedAppointmentNo('');

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detailedError =
          Array.isArray(data.errors) && data.errors.length > 0
            ? data.errors.join(', ')
            : data.message || data.error || 'Unable to book appointment. Please try again.';
        setBookingError(detailedError);
        return;
      }

      const appointmentNo =
        data.appointmentNo || data.appointment?.appointmentNo || '';
      setBookedAppointmentNo(appointmentNo);
    } catch (error) {
      setBookingError('Unable to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card">
      <h2>Book Appointment</h2>
      <p className="text-muted">Select a doctor, date, time slot, and visit type.</p>

      {loadingDoctors && <p className="text-muted">Loading doctors...</p>}
      {doctorError && <p className="feedback feedback-error">{doctorError}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="doctor">
            Doctor
          </label>
          <select
            id="doctor"
            className="form-control"
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            required
          >
            <option value="">-- Select a Doctor --</option>
            {doctors.map((doc) => {
              const value = String(doc._id || doc.id || doc.name);
              return (
                <option key={value} value={value}>
                  {doc.name}
                  {doc.specialization ? ` - ${doc.specialization}` : ''} (₹{doc.consultationFee})
                  {doc.isAvailable === false ? ' [Unavailable]' : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="date">
            Date
          </label>
          <input
            id="date"
            className="form-control"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="timeSlot">
            Time Slot
          </label>
          <select
            id="timeSlot"
            className="form-control"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            required
          >
            {ALLOWED_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="visitType">
            Visit Type
          </label>
          <select
            id="visitType"
            className="form-control"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            required
          >
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>

        {payableFee !== null && (
          <div className="fee-summary">
            <span>Payable fee: ₹{payableFee}</span>
          </div>
        )}

        {bookingError && <p className="feedback feedback-error">{bookingError}</p>}
        {bookedAppointmentNo && (
          <p className="feedback feedback-success">
            Appointment booked successfully! Appointment No:{' '}
            <strong>{bookedAppointmentNo}</strong>
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </section>
  );
}

export default BookAppointmentPage;
