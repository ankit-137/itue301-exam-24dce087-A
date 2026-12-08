import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { API_BASE_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch appointments');
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.appointments || [];

        if (isMounted) {
          setAppointments(list);
        }
      } catch (err) {
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    setCancelError('');

    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    const appointmentId = target?._id || target?.id;

    if (!appointmentId) {
      setCancelError('Unable to cancel appointment: missing appointment ID.');
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/appointments/${appointmentId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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
            : data.message || data.error || 'Unable to cancel appointment. Please try again.';
        setCancelError(detailedError);
        return;
      }

      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((item) =>
          (item._id || item.id) === appointmentId
            ? { ...item, ...updated, status: updated.status || 'cancelled' }
            : item
        )
      );
    } catch (err) {
      setCancelError('Unable to cancel appointment. Please try again.');
    }
  };

  // Combine status and visit-type filters on the already-fetched appointments array
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <section className="appointments-page">
      <h2>My Appointments</h2>

      <div className="filters-bar">
        <div className="filter-item">
          <label className="form-label" htmlFor="statusFilter">
            Status
          </label>
          <select
            id="statusFilter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label className="form-label" htmlFor="visitTypeFilter">
            Visit Type
          </label>
          <select
            id="visitTypeFilter"
            className="form-control"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((typeOption) => (
              <option key={typeOption} value={typeOption}>
                {typeOption}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="loading-state">Loading your appointments...</div>}
      {error && <p className="feedback feedback-error">{error}</p>}
      {cancelError && <p className="feedback feedback-error">{cancelError}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">No appointments found.</div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.id || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={
                appointment.doctorName ||
                appointment.doctorId?.name ||
                appointment.doctor?.name ||
                'Doctor'
              }
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
