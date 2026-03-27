import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'https://xildfgramyzvwkoevsbk.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_xjN0S8NAfHA02r06GvAHhQ_zOZiYd7s';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
