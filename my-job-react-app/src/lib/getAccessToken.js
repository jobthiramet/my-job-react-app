import { supabase } from '../lib/supabase';

/** Current Supabase access token for Authorization headers. */
export async function getAccessToken() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.access_token || localStorage.getItem('token') || null;
}
