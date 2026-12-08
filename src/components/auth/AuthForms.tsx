'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { fmt, useApp } from '@/components/providers/Providers';
import { useAuth, type AuthErrorCode } from '@/components/providers/AuthProvider';
import { LogoMark } from '@/components/layout/Logo';
import { backendEnabled } from '@/lib/supabase';

const inputCls =
  'mt-1 block min-h-[48px] w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-base focus-ring dark:border-white/15 dark:bg-neutral-800';

/** Only allow redirects to pages on this site. */
function safeNext(): string {
  const n = new URLSearchParams(window.location.search).get('next');
  return n && n.startsWith('/') && !n.startsWith('//') ? n : '/dashboard/';
}

function Card({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  const { t } = useApp();
  return (
    <div className="mx-auto w-full max-w-md px-4 py-14">
      <div className="card p-6 sm:p-8">
        <LogoMark size={40} />
        <h1 className="mt-5 text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-neutral-600 dark:text-neutral-400">{subtitle}</p>}
        {!backendEnabled && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t.auth.notConfigured}</p>
        )}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-5 text-center text-sm">{footer}</div>}
    </div>
  );
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  autoComplete,
  hint,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required
        minLength={type === 'password' ? 8 : undefined}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-neutral-500">
          {hint}
        </p>
      )}
    </div>
  );
}

function Message({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl p-3 text-sm ${
        kind === 'error'
          ? 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200'
          : 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-200'
      }`}
    >
      {children}
    </p>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  const { t } = useApp();
  return (
    <button type="submit" disabled={busy || !backendEnabled} className="btn-primary w-full py-3.5 text-base">
      {busy ? t.auth.loading : children}
    </button>
  );
}

/** Sends already-signed-in visitors straight to the dashboard. */
function useRedirectIfSignedIn() {
  const { ready, user } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && user) router.replace(safeNext());
  }, [ready, user, router]);
}

export function SignInForm() {
  const { t } = useApp();
  const a = t.auth;
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorCode | null>(null);
  useRedirectIfSignedIn();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await signIn(email.trim(), password);
    setBusy(false);
    if (r.error) setError(r.error);
    else router.replace(safeNext());
  };

  return (
    <Card
      title={a.signinTitle}
      subtitle={a.signinSub}
      footer={
        <>
          {a.noAccount}{' '}
          <Link href="/signup/" className="rounded font-semibold text-accent underline focus-ring">
            {a.createOne}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field id="email" label={a.email} type="email" value={email} onChange={setEmail} autoComplete="email" />
        <Field id="password" label={a.password} type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        <div className="text-right">
          <Link href="/forgot-password/" className="rounded text-sm font-medium underline focus-ring">
            {a.forgot}
          </Link>
        </div>
        {error && <Message kind="error">{a.errors[error]}</Message>}
        <SubmitButton busy={busy}>{a.signinBtn}</SubmitButton>
      </form>
    </Card>
  );
}

export function SignUpForm() {
  const { t } = useApp();
  const a = t.auth;
  const { signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorCode | 'mismatch' | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  useRedirectIfSignedIn();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError('weak');
    if (password !== confirm) return setError('mismatch');
    setBusy(true);
    const r = await signUp(email.trim(), password);
    setBusy(false);
    if (r.error) setError(r.error);
    else if (r.signedIn) router.replace('/dashboard/');
    else setSentTo(email.trim());
  };

  return (
    <Card
      title={a.signupTitle}
      subtitle={a.signupSub}
      footer={
        <>
          {a.haveAccount}{' '}
          <Link href="/signin/" className="rounded font-semibold text-accent underline focus-ring">
            {a.signinBtn}
          </Link>
        </>
      }
    >
      {sentTo ? (
        <Message kind="ok">{fmt(a.checkEmail, { e: sentTo })}</Message>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field id="email" label={a.email} type="email" value={email} onChange={setEmail} autoComplete="email" />
          <Field id="password" label={a.password} type="password" value={password} onChange={setPassword} autoComplete="new-password" hint={a.passwordHint} />
          <Field id="confirm" label={a.confirmPassword} type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          {error && <Message kind="error">{a.errors[error]}</Message>}
          <SubmitButton busy={busy}>{a.signupBtn}</SubmitButton>
        </form>
      )}
    </Card>
  );
}

export function ForgotForm() {
  const { t } = useApp();
  const a = t.auth;
  const { sendReset } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorCode | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await sendReset(email.trim());
    setBusy(false);
    if (r.error) setError(r.error);
    else setSentTo(email.trim());
  };

  return (
    <Card
      title={a.forgotTitle}
      subtitle={a.forgotSub}
      footer={
        <Link href="/signin/" className="rounded font-semibold underline focus-ring">
          ← {a.backToSignin}
        </Link>
      }
    >
      {sentTo ? (
        <Message kind="ok">{fmt(a.linkSent, { e: sentTo })}</Message>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field id="email" label={a.email} type="email" value={email} onChange={setEmail} autoComplete="email" />
          {error && <Message kind="error">{a.errors[error]}</Message>}
          <SubmitButton busy={busy}>{a.sendLink}</SubmitButton>
        </form>
      )}
    </Card>
  );
}

export function ResetForm() {
  const { t } = useApp();
  const a = t.auth;
  const { ready, user, updatePassword } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorCode | 'mismatch' | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError('weak');
    if (password !== confirm) return setError('mismatch');
    setBusy(true);
    const r = await updatePassword(password);
    setBusy(false);
    if (r.error) return setError(r.error);
    setDone(true);
    setTimeout(() => router.replace('/dashboard/'), 1200);
  };

  // The reset link signs the user in. Without a session, the link is expired or already used.
  const linkInvalid = backendEnabled && ready && !user && !done;

  return (
    <Card
      title={a.resetTitle}
      footer={
        <Link href="/signin/" className="rounded font-semibold underline focus-ring">
          ← {a.backToSignin}
        </Link>
      }
    >
      {done ? (
        <Message kind="ok">{a.resetDone}</Message>
      ) : linkInvalid ? (
        <div className="space-y-4">
          <Message kind="error">{a.linkExpired}</Message>
          <Link href="/forgot-password/" className="btn-primary w-full py-3.5">
            {a.sendLink}
          </Link>
        </div>
      ) : !ready ? (
        <p className="text-neutral-500">{a.loading}</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field id="password" label={a.newPassword} type="password" value={password} onChange={setPassword} autoComplete="new-password" hint={a.passwordHint} />
          <Field id="confirm" label={a.confirmPassword} type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          {error && <Message kind="error">{a.errors[error]}</Message>}
          <SubmitButton busy={busy}>{a.saveBtn}</SubmitButton>
        </form>
      )}
    </Card>
  );
}
