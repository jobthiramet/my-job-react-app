import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useAuth } from '../context/AuthContext';
import { validateForgotEmailForm } from '../utils/forgotPasswordValidation';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateForgotEmailForm({ email });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSending(true);

    try {
      const result = await requestPasswordReset(email);
      setSentTo(result.email);
    } catch (err) {
      setFormError(
        err.message || 'Unable to send the password reset email. Please try again.',
      );
    } finally {
      setIsSending(false);
    }
  }

  if (sentTo) {
    return (
      <div className="auth-page">
        <div className="app-container">
          <NavBar />
          <main className="auth-main">
            <div className="auth-card">
              <h1 className="auth-title">Check your email</h1>
              <p className="auth-subtitle">
                We sent a password reset link to <strong>{sentTo}</strong>. Open
                the email and follow the link to set a new password.
              </p>
              <button
                type="button"
                className="auth-submit"
                onClick={() => navigate('/login')}
              >
                Back to log in
              </button>
              <button
                type="button"
                className="auth-secondary-btn"
                onClick={() => {
                  setSentTo('');
                  setEmail('');
                }}
              >
                Send again
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="app-container">
        <NavBar />
        <main className="auth-main">
          <div className="auth-card">
            <h1 className="auth-title">Forgot password</h1>
            <p className="auth-subtitle">
              Enter your account email and we will send a password reset link.
            </p>
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className={`form-field ${errors.email ? 'has-error' : ''}`}>
                <label htmlFor="forgot-email">Email</label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  disabled={isSending}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setFormError('');
                    if (errors.email) {
                      setErrors((current) => {
                        const next = { ...current };
                        delete next.email;
                        return next;
                      });
                    }
                  }}
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <button type="submit" className="auth-submit" disabled={isSending}>
                {isSending ? 'Sending...' : 'Send reset link'}
              </button>
            </form>
            <p className="auth-footer">
              Remember your password? <Link to="/login">Log in</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
