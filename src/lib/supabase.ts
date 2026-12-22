import type { SupabaseClient } from '@supabase/supabase-js';

// The publishable key is meant to be public. What it can do is decided by the
// database's row-level security: anyone can read, only the owner can write.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://celuqakalleurngsjapi.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_ozxECB1M479uEyJqFkiVYA_uK1ulth2';

let client: Promise<SupabaseClient> | null = null;

/** Loaded on demand so it never delays first paint. */
export const getSupabase = () =>
  (client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_KEY)));
