const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(dateInput) {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <div style={{ border: '1px solid #ccc', padding: '12px', marginBottom: '12px', borderRadius: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Appointment #{appointmentNo}</strong>
        <span
          style={{
            backgroundColor: badgeColor,
            color: '#fff',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '12px',
          }}
        >
          {status}
        </span>
      </div>

      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time Slot: {timeSlot}</p>
      <p>
        Visit Type: {visitType}{' '}
        {visitType === 'video' && (
          <span
            style={{
              backgroundColor: '#eee',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            VIDEO
          </span>
        )}
      </p>
      <p>Fee: ₹{fee}</p>

      {status === 'booked' && (
        <button type="button" onClick={() => onCancel && onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
