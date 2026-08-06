import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useAuth } from '../context/AuthContext';
import { validateAvatarFile } from '../lib/uploadAvatar';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, loading, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: '',
    username: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      username: user.username || '',
    });
    setPreviewUrl(user.avatar || '');
    setAvatarFile(null);
  }, [user]);

  useEffect(() => {
    if (!avatarFile) return undefined;
    const objectUrl = URL.createObjectURL(avatarFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile]);

  const initial = useMemo(
    () => form.name?.trim()?.charAt(0)?.toUpperCase() || '?',
    [form.name],
  );

  if (!loading && !user) {
    return <Navigate to="/login" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setSuccess('');
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setAvatarFile(file);
    setError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }

    if (!form.username.trim()) {
      setError('Username is required.');
      return;
    }

    setSaving(true);

    try {
      await updateProfile({
        name: form.name,
        username: form.username,
        avatarFile: avatarFile || undefined,
      });
      setAvatarFile(null);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="auth-page">
      <div className="app-container">
        <NavBar />
        <main className="auth-main">
          <div className="auth-card profile-card">
            <div className="profile-header">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={form.name || 'Profile'}
                  className="profile-avatar profile-avatar-img"
                />
              ) : (
                <div className="profile-avatar" aria-hidden="true">
                  {initial}
                </div>
              )}
              <h1 className="auth-title profile-title">User profile</h1>
              <p className="profile-subtitle">@{form.username || user?.username}</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="avatar">Profile picture</label>
                <input
                  id="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleAvatarChange}
                  disabled={saving}
                />
              </div>

              <div className="form-field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>

              <div className="form-field">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>

              <div className="form-field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                />
              </div>

              {error && <p className="form-error">{error}</p>}
              {success && <p className="form-success">{success}</p>}

              <button type="submit" className="auth-submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </form>

            <button
              type="button"
              className="auth-secondary-btn profile-logout"
              onClick={handleLogout}
              disabled={saving}
            >
              Log out
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
