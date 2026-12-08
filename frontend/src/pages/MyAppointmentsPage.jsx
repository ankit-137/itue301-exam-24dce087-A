import AppointmentCard from '../components/AppointmentCard.jsx';

// Placeholder appointments until appointment API integration is implemented
const PLACEHOLDER_APPOINTMENTS = [
  {
    appointmentNo: 'APT-101',
    doctorName: 'Dr. Ananya Sharma',
    date: '2026-12-10',
    timeSlot: '10:00',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
];

function MyAppointmentsPage() {
  const handleCancel = (appointmentNo) => {
    // Appointment cancellation API will be connected in a future task
    console.log('Cancel requested for:', appointmentNo);
  };

  return (
    <div style={{ padding: '16px', maxWidth: '600px' }}>
      <h2>My Appointments</h2>
      {PLACEHOLDER_APPOINTMENTS.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        PLACEHOLDER_APPOINTMENTS.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorName}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))
      )}
    </div>
  );
}

export default MyAppointmentsPage;
