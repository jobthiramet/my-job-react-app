import React, { useEffect, useState } from 'react';
import Toast from '../../components/admin/Toast';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../data/users';
import { validateAvatarFile } from '../../lib/uploadAvatar';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';

export default function AdminProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    avatar: user?.avatar || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.avatar || '');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      avatar: user.avatar || '',
    });
    if (!avatarFile) {
      setPreviewUrl(user.avatar || '');
    }
  }, [user, avatarFile]);

  useEffect(() => {
    if (!avatarFile) return undefined;
    const objectUrl = URL.createObjectURL(avatarFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError('');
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
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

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
      const saved = await updateProfile({
        name: form.name,
        username: form.username,
        avatarFile: avatarFile || undefined,
      });
      setForm({
        name: saved.name || '',
        username: saved.username || '',
        email: saved.email || '',
        avatar: saved.avatar || '',
      });
      setPreviewUrl(saved.avatar || '');
      setAvatarFile(null);
      setToast('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <Toast message={toast} onClose={() => setToast('')} />

      <div className="admin-page-header">
        <div>
          <h1>Profile</h1>
          <p>View and update your admin profile information.</p>
        </div>
      </div>

      <form className="admin-form admin-form-narrow" onSubmit={handleSubmit}>
        <div className="admin-profile-avatar-block">
          <img
            src={previewUrl || form.avatar || DEFAULT_AVATAR}
            alt={form.name || 'Profile'}
            className="admin-profile-avatar"
          />
          <div className="admin-field">
            <label htmlFor="avatar">Profile picture</label>
            <input
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleAvatarChange}
              disabled={saving}
            />
          </div>
        </div>

        <div className="admin-field">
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

        <div className="admin-field">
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

        <div className="admin-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} disabled />
        </div>

        <div className="admin-field">
          <label>Role</label>
          <input type="text" value={getRoleLabel(user?.role)} disabled />
        </div>

        {error && <p className="admin-form-error">{error}</p>}

        <button type="submit" className="admin-primary-btn" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
