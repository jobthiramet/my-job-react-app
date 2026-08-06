import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { mapSupabaseUser } from '../lib/mapSupabaseUser';
import { supabase } from '../lib/supabase';
import { uploadAvatarFile } from '../lib/uploadAvatar';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setUser(mapSupabaseUser(session?.user));
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapSupabaseUser(session?.user));
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          throw new Error(error.message);
        }

        const mapped = mapSupabaseUser(data.user);
        setUser(mapped);
        return mapped;
      },
      async signUp({ name, username, email, password }) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim(),
              username: username.trim(),
              role: 'user',
            },
          },
        });

        if (error) {
          throw new Error(error.message);
        }

        // Email confirmation may be enabled — session can be null until verified.
        const mapped = mapSupabaseUser(data.user);
        if (data.session) {
          setUser(mapped);
        }

        return {
          user: mapped,
          session: data.session,
          needsEmailConfirmation: !data.session,
        };
      },
      async logout() {
        const { error } = await supabase.auth.signOut();
        if (error) {
          throw new Error(error.message);
        }
        setUser(null);
      },
      async updateProfile(updates) {
        const currentUserId =
          user?.id ||
          (await supabase.auth.getUser()).data.user?.id ||
          null;

        let avatarUrl = updates.avatar;

        if (updates.avatarFile) {
          avatarUrl = await uploadAvatarFile(updates.avatarFile, currentUserId);
        }

        const nextMeta = {
          name: updates.name?.trim(),
          username: updates.username?.trim(),
        };

        if (avatarUrl !== undefined) {
          nextMeta.avatar = avatarUrl;
          nextMeta.avatar_url = avatarUrl;
        }

        const { data, error } = await supabase.auth.updateUser({
          data: nextMeta,
        });

        if (error) {
          throw new Error(error.message);
        }

        const mapped = mapSupabaseUser(data.user);
        setUser(mapped);
        return mapped;
      },
      async changePassword(nextPassword) {
        const { data, error } = await supabase.auth.updateUser({
          password: nextPassword,
        });

        if (error) {
          throw new Error(error.message);
        }

        const mapped = mapSupabaseUser(data.user);
        setUser(mapped);
        return mapped;
      },
      async requestPasswordReset(email) {
        const redirectTo = `${window.location.origin}/reset-password`;
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo },
        );

        if (error) {
          throw new Error(error.message);
        }

        return { email: email.trim().toLowerCase() };
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
