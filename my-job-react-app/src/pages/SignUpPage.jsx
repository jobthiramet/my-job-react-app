import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useAuth } from '../context/AuthContext';
import { validateSignUpForm } from '../utils/signUpValidation';

const initialForm = {
  name: '',
  username: '',
  email: '',
  password: '',
};

export default function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setFormError('');

    if (errors[name]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateSignUpForm(form, []);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setFormError('');

    try {
      const result = await signUp({
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      navigate('/signup/success', {
        state: {
          fromSignUp: true,
          needsEmailConfirmation: Boolean(result?.needsEmailConfirmation),
          email: form.email.trim(),
        },
      });
    } catch (err) {
      setFormError(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="app-container">
        <NavBar />
        <main className="auth-main">
          <div className="auth-card">
            <h1 className="auth-title">Sign up</h1>
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className={`form-field ${errors.name ? 'has-error' : ''}`}>
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              <div className={`form-field ${errors.username ? 'has-error' : ''}`}>
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.username && <p className="field-error">{errors.username}</p>}
              </div>

              <div className={`form-field ${errors.email ? 'has-error' : ''}`}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className={`form-field ${errors.password ? 'has-error' : ''}`}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.password && <p className="field-error">{errors.password}</p>}
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Sign up'}
              </button>
            </form>
            <p className="auth-footer">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
