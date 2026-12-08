import { Link } from 'react-router-dom';

function NavBar() {
  return (
    <nav style={{ display: 'flex', gap: '16px', padding: '12px 16px', borderBottom: '1px solid #ddd' }}>
      <strong>MediSlot</strong>
      <Link to="/">Login</Link>
      <Link to="/book">Book Appointment</Link>
      <Link to="/my-appointments">My Appointments</Link>
      <Link to="/doctor">Doctor Panel</Link>
    </nav>
  );
}

export default NavBar;
