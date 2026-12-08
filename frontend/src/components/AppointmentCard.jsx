const STATUS_COLORS = {
  booked: '#2563EB',
  'checked-in': '#0D9488',
  'in-consultation': '#C2410C',
  completed: '#15803D',
  cancelled: '#64748B',
};

function formatDate(dateInput) {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);

  // Use UTC components so midnight-UTC dates never shift backward across timezones
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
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
  const badgeColor = STATUS_COLORS[status] || '#64748B';

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <span className="appointment-no">Appointment #{appointmentNo}</span>
        <span className="status-badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div className="appointment-details">
        <div>
          <span className="appointment-detail-label">Doctor</span>
          <span className="appointment-detail-value">{doctorName}</span>
        </div>
        <div>
          <span className="appointment-detail-label">Date</span>
          <span className="appointment-detail-value">{formatDate(date)}</span>
        </div>
        <div>
          <span className="appointment-detail-label">Time Slot</span>
          <span className="appointment-detail-value">{timeSlot}</span>
        </div>
        <div>
          <span className="appointment-detail-label">Visit Type</span>
          <span className="appointment-detail-value">
            {visitType}
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </span>
        </div>
        <div>
          <span className="appointment-detail-label">Fee</span>
          <span className="appointment-detail-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
