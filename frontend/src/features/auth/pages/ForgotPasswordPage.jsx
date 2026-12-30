import { useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import { forgotPassword } from '../api/authApi.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFeedback({ variant: '', message: '' });
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('Email is required');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError('Must be a valid email address');
      return;
    }

    setEmailError('');
    setIsSubmitting(true);
    try {
      const response = await forgotPassword({ email: trimmed });
      setFeedback({
        variant: 'info',
        message: response.message,
      });
    } catch (error) {
      setFeedback({
        variant: 'danger',
        message: error.message || 'Unable to process password reset request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="magnus-auth-page">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="card magnus-auth-card border-0 shadow-lg">
              <div className="card-body p-4 p-md-5">
                <div className="text-center mb-4">
                  <div className="magnus-auth-badge mx-auto mb-3">
                    <i className="bi bi-key-fill fs-3 text-white" aria-hidden="true" />
                  </div>
                  <h1 className="h4 fw-bold mb-1">Forgot Password</h1>
                  <p className="text-muted small mb-0">
                    Enter your registered email address for password reset instructions.
                  </p>
                </div>

                {feedback.message && (
                  <AlertBanner
                    variant={feedback.variant}
                    message={feedback.message}
                    onClose={() => setFeedback({ variant: '', message: '' })}
                  />
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="forgot-email" className="form-label fw-semibold">
                      Email
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      className={`form-control${emailError ? ' is-invalid' : ''}`}
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError('');
                      }}
                      disabled={isSubmitting}
                    />
                    {emailError && <div className="invalid-feedback">{emailError}</div>}
                  </div>

                  <div className="d-grid mb-3">
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Submitting...' : 'Reset Password'}
                    </button>
                  </div>
                </form>

                <div className="text-center">
                  <Link to="/login" className="small text-decoration-none">
                    <i className="bi bi-arrow-left me-1" aria-hidden="true" />
                    Back to Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

