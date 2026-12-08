import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const completeLogin = (userData, authToken) => {
    login(userData, authToken);
    if (userData?.role === 'doctor') {
      navigate('/doctor');
    } else {
      navigate('/my-appointments');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || data.error || 'Invalid email or password.');
        return;
      }

      const authToken = data.token;
      const userData = data.user || {
        email,
        role: data.role || 'patient',
        name: data.name || email,
      };

      completeLogin(userData, authToken);
    } catch (err) {
      setError(
        'Backend login endpoint is not reachable. Use a Demo Login button below to test the frontend.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (role) => {
    completeLogin(
      {
        name: role === 'doctor' ? 'Dr. Demo' : 'Demo Patient',
        email: `${role}@medislot.local`,
        role,
      },
      `demo-${role}-token`
    );
  };

  return (
    <section className="auth-wrapper">
      <div className="auth-card">
        <h2>Login to MediSlot</h2>
        <p className="auth-subtitle">Sign in to book and track your clinic appointments.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="form-control"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="form-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <p className="feedback feedback-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>

        <div className="demo-access">
          <p className="demo-access-title">Demo Access (for frontend demonstration)</p>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleDemoLogin('patient')}
            >
              Demo Login as Patient
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleDemoLogin('doctor')}
            >
              Demo Login as Doctor
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
