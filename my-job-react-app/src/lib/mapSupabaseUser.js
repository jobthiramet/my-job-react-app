import { findUserByEmail, normalizeRole, ROLES } from '../data/users';

/**
 * Map a Supabase auth user into the shape used across the blog app.
 * Local user records still supply demo AdminIT / AdminBlog roles when present.
 */
export function mapSupabaseUser(authUser) {
  if (!authUser) return null;

  const meta = authUser.user_metadata || {};
  const email = authUser.email || '';
  const localUser = email ? findUserByEmail(email) : null;
  const emailUsername = email.includes('@') ? email.split('@')[0] : 'user';

  return {
    id: authUser.id,
    email,
    name: meta.name || meta.full_name || localUser?.name || emailUsername,
    username: meta.username || localUser?.username || emailUsername,
    role: normalizeRole(meta.role || localUser?.role || ROLES.USER),
    avatar: meta.avatar || meta.avatar_url || localUser?.avatar || '',
  };
}
