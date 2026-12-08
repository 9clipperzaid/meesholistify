'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { backendEnabled, getSupabase } from '@/lib/supabase';

export type AuthErrorCode = 'invalid' | 'notConfirmed' | 'exists' | 'weak' | 'rateLimit' | 'network' | 'generic';

interface Result {
  error?: AuthErrorCode;
  /** signUp only: true when the account is active right away (email confirmation turned off). */
  signedIn?: boolean;
}

interface AuthCtx {
  /** False until we know whether someone is signed in. */
  ready: boolean;
  user: User | null;
  /** True after the user opened a password-reset link. */
  recovering: boolean;
  signIn: (email: string, password: string) => Promise<Result>;
  signUp: (email: string, password: string) => Promise<Result>;
  signOut: () => Promise<void>;
  sendReset: (email: string) => Promise<Result>;
  updatePassword: (password: string) => Promise<Result>;
}

const Ctx = createContext<AuthCtx | null>(null);

/** Turns Supabase error messages into codes the UI can translate. */
function toCode(err: { message?: string; status?: number } | null | undefined): AuthErrorCode | undefined {
  if (!err) return undefined;
  const m = (err.message ?? '').toLowerCase();
  if (m.includes('invalid login')) return 'invalid';
  if (m.includes('not confirmed')) return 'notConfirmed';
  if (m.includes('already registered') || m.includes('already exists')) return 'exists';
  if (m.includes('password') && (m.includes('least') || m.includes('weak') || m.includes('short'))) return 'weak';
  if (err.status === 429 || m.includes('rate limit') || m.includes('too many')) return 'rateLimit';
  if (m.includes('fetch') || m.includes('network')) return 'network';
  return 'generic';
}

const notReady: Result = { error: 'generic' };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!backendEnabled);
  const [user, setUser] = useState<User | null>(null);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    const sbp = getSupabase();
    if (!sbp) return;
    let unsub: (() => void) | undefined;
    sbp
      .then(async (sb) => {
        const { data } = await sb.auth.getSession();
        setUser(data.session?.user ?? null);
        setReady(true);
        const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
          setUser(session?.user ?? null);
          if (event === 'PASSWORD_RECOVERY') setRecovering(true);
        });
        unsub = () => sub.subscription.unsubscribe();
      })
      .catch(() => setReady(true));
    return () => unsub?.();
  }, []);

  const origin = () => window.location.origin;

  const signIn = useCallback(async (email: string, password: string): Promise<Result> => {
    const sbp = getSupabase();
    if (!sbp) return notReady;
    try {
      const { error } = await (await sbp).auth.signInWithPassword({ email, password });
      return { error: toCode(error) };
    } catch {
      return { error: 'network' };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<Result> => {
    const sbp = getSupabase();
    if (!sbp) return notReady;
    try {
      const { data, error } = await (await sbp).auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${origin()}/dashboard/` },
      });
      if (error) return { error: toCode(error) };
      // Supabase returns a user with no identities when the email is already registered.
      if (data.user && data.user.identities?.length === 0) return { error: 'exists' };
      return { signedIn: !!data.session };
    } catch {
      return { error: 'network' };
    }
  }, []);

  const signOut = useCallback(async () => {
    const sbp = getSupabase();
    if (!sbp) return;
    await (await sbp).auth.signOut();
    setUser(null);
  }, []);

  const sendReset = useCallback(async (email: string): Promise<Result> => {
    const sbp = getSupabase();
    if (!sbp) return notReady;
    try {
      const { error } = await (await sbp).auth.resetPasswordForEmail(email, { redirectTo: `${origin()}/reset-password/` });
      return { error: toCode(error) };
    } catch {
      return { error: 'network' };
    }
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<Result> => {
    const sbp = getSupabase();
    if (!sbp) return notReady;
    try {
      const { error } = await (await sbp).auth.updateUser({ password });
      if (!error) setRecovering(false);
      return { error: toCode(error) };
    } catch {
      return { error: 'network' };
    }
  }, []);

  const value = useMemo(
    () => ({ ready, user, recovering, signIn, signUp, signOut, sendReset, updatePassword }),
    [ready, user, recovering, signIn, signUp, signOut, sendReset, updatePassword],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
