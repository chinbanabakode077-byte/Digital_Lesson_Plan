import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.login(formData);
      const { token, user } = response.data;
      login(user, token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-root">
      {/* Decorative background grid */}
      <div className="login-bg" aria-hidden="true">
        <div className="bg-grid" />
        <div className="bg-accent top-left" />
        <div className="bg-accent bottom-right" />
      </div>

      <div className="login-wrapper">
        {/* Branding panel */}
        <aside className="login-brand">
          <div className="brand-inner">
            <div className="brand-icon">
              <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="6" width="30" height="36" rx="3" fill="currentColor" opacity="0.15" />
                <rect x="4" y="6" width="30" height="36" rx="3" stroke="currentColor" strokeWidth="2" />
                <path d="M12 16h14M12 22h14M12 28h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <circle cx="38" cy="36" r="8" fill="currentColor" />
                <path d="M35 36l2 2 4-4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="brand-title">Digital Lesson Plan</h1>
            <p className="brand-subtitle">Management System</p>
            <div className="brand-divider" />
            <ul className="brand-features">
              <li>
                <span className="feat-dot" />
                Role-based access for Teachers, HODs &amp; Principals
              </li>
              <li>
                <span className="feat-dot" />
                Full lesson plan lifecycle — draft to approval
              </li>
              <li>
                <span className="feat-dot" />
                Instant search, filter &amp; print-ready exports
              </li>
            </ul>
          </div>
          <p className="brand-version">v1.0.0 &nbsp;·&nbsp; March 2026</p>
        </aside>

        {/* Login form panel */}
        <main className="login-card">
          <div className="login-card-inner">
            <header className="login-header">
              <h2>Welcome back</h2>
              <p>Sign in to your account to continue</p>
            </header>

            {error && (
              <div className="login-error" role="alert">
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 9V5h2v4H9zm0 2h2v4H9v-4z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              {/* Email */}
              <div className="field-group">
                <label htmlFor="email" className="field-label">
                  Email address
                </label>
                <div className="field-input-wrap">
                  <span className="field-icon">
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@school.edu"
                    value={formData.email}
                    onChange={handleChange}
                    className="field-input"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="field-group">
                <label htmlFor="password" className="field-label">
                  Password
                </label>
                <div className="field-input-wrap">
                  <span className="field-icon">
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="field-input"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                        <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                        <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-btn" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="login-note">
              Access is provisioned by your institution administrator. Contact your HOD or Principal if you need an account.
            </p>
            <p className="login-note" style={{ borderTop: 'none', paddingTop: 8 }}>
              <Link to="/" className="login-back">← Back to home</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LoginPage;