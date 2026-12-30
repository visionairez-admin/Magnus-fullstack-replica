import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import { REMEMBERED_EMAIL_KEY, useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage({ mode = 'user' }) {
  const isAdminMode = mode === 'admin';
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAuthLoading, sessionExpired, login, clearSessionExpired } = useAuth();

  const [email, setEmail] = useState(() => {
    if (isAdminMode) {
      return '';
    }
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() =>
    !isAdminMode && Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY)),
  );
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [statusFeedback, setStatusFeedback] = useState({ variant: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayedFeedback = statusFeedback.message
    ? statusFeedback
    : sessionExpired
      ? { variant: 'warning', message: 'Your session has expired. Please sign in again.' }
      : { variant: '', message: '' };

  if (!isAuthLoading && isAuthenticated) {
    const destination = location.state?.from?.pathname || '/';
    return <Navigate to={destination} replace />;
  }

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Must be a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setStatusFeedback({ variant: '', message: '' });
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
        rememberMe,
        loginType: isAdminMode ? 'ADMIN' : 'USER',
      });
      setStatusFeedback({
        variant: 'success',
        message: 'Sign in successful. Redirecting...',
      });
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors(error.fieldErrors);
      }
      setStatusFeedback({
        variant: 'danger',
        message: error.message || 'Unable to sign in. Please check your credentials and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="magnus-auth-page">
      <div className="container py-5">
        <div className="row justify-content-center align-items-stretch g-4">
          <div className="col-lg-5 col-md-8">
            <div className="card magnus-auth-card border-0 shadow-lg h-100">
              <div className="card-body p-4 p-md-5 d-flex flex-column">
                <div className="text-center mb-4">
                  <div className="magnus-auth-badge mx-auto mb-3">
                    <i className="bi bi-mortarboard-fill fs-3 text-white" aria-hidden="true" />
                  </div>
                  <h1 className="h3 fw-bold mb-1">JALA Academy</h1>
                  <p className="text-muted mb-0">
                    {isAdminMode
                      ? 'Administrator Login — Sign in with admin credentials'
                      : 'Use the below details to login'}
                  </p>
                </div>

                {displayedFeedback.message && (
                  <AlertBanner
                    variant={displayedFeedback.variant}
                    message={displayedFeedback.message}
                    onClose={() => {
                      setStatusFeedback({ variant: '', message: '' });
                      clearSessionExpired();
                    }}
                  />
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="login-email" className="form-label fw-semibold">
                      Email
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-envelope" aria-hidden="true" />
                      </span>
                      <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                        placeholder="Email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        disabled={isSubmitting}
                      />
                      {fieldErrors.email && (
                        <div className="invalid-feedback">{fieldErrors.email}</div>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="login-password" className="form-label fw-semibold">
                      Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-lock" aria-hidden="true" />
                      </span>
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, password: '' }));
                        }}
                        disabled={isSubmitting}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        disabled={isSubmitting}
                      >
                        <i
                          className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                          aria-hidden="true"
                        />
                      </button>
                      {fieldErrors.password && (
                        <div className="invalid-feedback">{fieldErrors.password}</div>
                      )}
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="form-check">
                      <input
                        id="login-remember-me"
                        type="checkbox"
                        className="form-check-input"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        disabled={isSubmitting}
                      />
                      <label htmlFor="login-remember-me" className="form-check-label">
                        Remember Me
                      </label>
                    </div>

                    <Link to="/forgot-password" className="small text-decoration-none">
                      Forgot Password
                    </Link>
                  </div>

                  <div className="d-grid mb-3">
                    <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                          Signing In...
                        </>
                      ) : (
                        'Sign In'
                      )}
                    </button>
                  </div>
                </form>

                <div className="magnus-auth-divider my-2">
                  <span>OR</span>
                </div>

                <div className="d-grid mt-2">
                  {isAdminMode ? (
                    <Link to="/login" className="btn btn-outline-secondary">
                      Back to User Login
                    </Link>
                  ) : (
                    <Link to="/admin-login" className="btn btn-outline-primary">
                      Admin Login
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-5 col-md-8">
            <div className="card magnus-auth-info border-0 shadow-lg h-100 text-white">
              <div className="card-body p-4 p-md-5 d-flex flex-column justify-content-between">
                <div>
                  <span className="badge text-bg-light text-primary mb-3 px-3 py-2">
                    Job-Oriented Training
                  </span>
                  <h2 className="h4 fw-bold mb-3">
                    Learn Everything You Need to Become Job-Ready
                  </h2>
                  <p className="mb-3 opacity-90">
                    JALA Academy offers practical, job-oriented training programs designed to help
                    learners master software development and QA automation skills with structured
                    guidance and real-world engineering practices.
                  </p>
                  <p className="mb-4 opacity-90">
                    Gain hands-on experience through live project training, full-stack CRUD
                    workflows, REST API integration, and interactive UI automation scenarios.
                  </p>

                  <div className="p-3 rounded magnus-auth-demo-box mb-4">
                    <div className="small fw-semibold mb-1">
                      <i className="bi bi-shield-lock me-2" aria-hidden="true" />
                      Local Authentication Configuration
                    </div>
                    <p className="small mb-0 opacity-90">
                      Sign in using the demo or administrator credentials configured in the backend
                      environment variables (see <code>README.md</code>).
                    </p>
                  </div>
                </div>

                <div>
                  <a
                    href="https://jalatechnologies.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-light fw-semibold"
                  >
                    Visit JALA Academy Website
                    <i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

