import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import NavBar from '../components/NavBar';

export default function SignUpSuccessPage() {
  const location = useLocation();

  if (!location.state?.fromSignUp) {
    return <Navigate to="/signup" replace />;
  }

  const needsEmailConfirmation = Boolean(location.state?.needsEmailConfirmation);
  const email = location.state?.email;

  return (
    <div className="auth-page">
      <div className="app-container">
        <NavBar />
        <main className="auth-main">
          <div className="auth-card success-card">
            <div className="success-icon" aria-hidden="true">
              <Check className="success-check" />
            </div>
            <h1 className="success-title">Registration success</h1>
            {needsEmailConfirmation ? (
              <p className="auth-subtitle">
                We sent a confirmation link
                {email ? (
                  <>
                    {' '}
                    to <strong>{email}</strong>
                  </>
                ) : null}
                . Please verify your email before logging in.
              </p>
            ) : (
              <p className="auth-subtitle">Your account is ready. You can continue.</p>
            )}
            <Link to={needsEmailConfirmation ? '/login' : '/'} className="success-continue">
              {needsEmailConfirmation ? 'Go to log in' : 'Continue'}
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
