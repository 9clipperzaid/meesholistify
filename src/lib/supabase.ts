'use client';

import type { SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False until the Supabase keys are set in .env.local (or in Vercel). The site then works in browser-only mode. */
export const backendEnabled = Boolean(url && anonKey);

let client: Promise<SupabaseClient> | null = null;

/** Loads the Supabase client lazily so it doesn't slow down the first page load. */
export function getSupabase(): Promise<SupabaseClient> | null {
  if (!backendEnabled) return null;
  if (!client) {
    client = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url!, anonKey!, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          // Implicit flow: email links (confirm, reset password) work even when opened in another browser.
          flowType: 'implicit',
        },
      }),
    );
  }
  return client;
}
