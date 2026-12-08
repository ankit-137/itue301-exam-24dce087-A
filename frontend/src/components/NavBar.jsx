import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLinkClass = (path) =>
    pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <span className="navbar-brand">MediSlot</span>

        <div className="navbar-links">
          <Link to="/" className={getLinkClass('/')}>
            Login
          </Link>
          <Link to="/register" className={getLinkClass('/register')}>
            Register
          </Link>
          <Link to="/book" className={getLinkClass('/book')}>
            Book Appointment
          </Link>
          <Link to="/my-appointments" className={getLinkClass('/my-appointments')}>
            My Appointments
          </Link>
          <Link to="/doctor" className={getLinkClass('/doctor')}>
            Doctor Panel
          </Link>
        </div>

        {token && (
          <div className="navbar-user">
            <span>
              Role: <span className="role-pill">{role}</span>
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}

export default NavBar;
