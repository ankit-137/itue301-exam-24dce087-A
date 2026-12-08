import { useEffect, useState } from 'react';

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
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState('');

  // Controlled form inputs
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorError('');

      try {
        const response = await fetch('/api/v1/doctors');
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

  const handleSubmit = (event) => {
    event.preventDefault();
    // Appointment booking submission API will be connected in a future task
  };

  return (
    <div style={{ padding: '16px', maxWidth: '480px' }}>
      <h2>Book Appointment</h2>

      {loadingDoctors && <p>Loading doctors...</p>}
      {doctorError && <p style={{ color: 'red' }}>{doctorError}</p>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="doctor">Doctor</label>
          <br />
          <select
            id="doctor"
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            required
          >
            <option value="">-- Select a Doctor --</option>
            {doctors.map((doc) => {
              const value = String(doc._id || doc.id || doc.name);
              return (
                <option key={value} value={value}>
                  {doc.name} (₹{doc.consultationFee})
                </option>
              );
            })}
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="date">Date</label>
          <br />
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="timeSlot">Time Slot</label>
          <br />
          <select
            id="timeSlot"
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

        <div style={{ marginBottom: '12px' }}>
          <label htmlFor="visitType">Visit Type</label>
          <br />
          <select
            id="visitType"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            required
          >
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>

        {payableFee !== null && (
          <p>
            <strong>Payable fee: ₹{payableFee}</strong>
          </p>
        )}

        <button type="submit">Book Appointment</button>
      </form>
    </div>
  );
}

export default BookAppointmentPage;
