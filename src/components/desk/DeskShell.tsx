'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import { fmt, useApp } from '@/components/providers/Providers';
import { useAuth } from '@/components/providers/AuthProvider';
import { ThemeLangButtons } from '@/components/layout/Header';
import { LogoMark } from '@/components/layout/Logo';
import { DeskProvider, useDesk } from '@/lib/desk/store';
import { backendEnabled } from '@/lib/supabase';
import { DeskUIProvider } from './ui';

function SaveStatus() {
  const { t } = useApp();
  const { saved, mode } = useDesk();
  const text =
    saved === 'saving'
      ? t.desk.nav.saving
      : saved === 'error'
        ? t.auth.saveError
        : saved === 'saved'
          ? mode === 'cloud'
            ? t.auth.cloudSaved
            : t.desk.nav.saved
          : t.desk.nav.idle;
  return <p className={`text-xs ${saved === 'error' ? 'text-red-300' : 'text-neutral-400'}`}>{text}</p>;
}

function Sidebar() {
  const { t } = useApp();
  const { user, signOut } = useAuth();
  const path = usePathname();
  const n = t.desk.nav;
  const items = [
    { href: '/dashboard/', label: n.overview },
    { href: '/dashboard/templates/', label: n.templates },
    { href: '/dashboard/products/', label: n.products },
    { href: '/dashboard/price/', label: n.price },
    { href: '/dashboard/pnl/', label: n.pnl },
    { href: '/dashboard/gst/', label: n.gst },
  ];
  const isOn = (href: string) => path === href || path === href.replace(/\/$/, '');

  return (
    <nav
      aria-label="Dashboard"
      className="sticky top-0 z-30 flex gap-1 overflow-x-auto bg-neutral-900 p-2 text-white md:h-screen md:w-60 md:flex-col md:overflow-visible md:p-4"
    >
      <Link href="/" className="mr-2 flex shrink-0 items-center gap-2 rounded-xl px-2 py-1 font-bold focus-ring md:mb-5 md:mr-0">
        <LogoMark size={32} />
        <span className="hidden md:inline">{siteConfig.name}</span>
      </Link>
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={isOn(i.href) ? 'page' : undefined}
          className={`flex min-h-[44px] shrink-0 items-center rounded-xl px-3 text-sm font-medium focus-ring ${
            isOn(i.href) ? 'bg-white/15 text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          {i.label}
        </Link>
      ))}
      <Link
        href="/cropper/meesho/"
        className="flex min-h-[44px] shrink-0 items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium text-neutral-300 hover:bg-white/10 hover:text-white focus-ring"
      >
        {n.cropper}
        <span className="rounded bg-accent px-1.5 text-[10px] font-bold text-white">PDF</span>
      </Link>
      {user && (
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex min-h-[44px] shrink-0 items-center rounded-xl px-3 text-sm font-medium text-neutral-300 hover:bg-white/10 hover:text-white focus-ring md:hidden"
        >
          {t.auth.signout}
        </button>
      )}
      <div className="mt-auto hidden space-y-3 px-3 md:block">
        <SaveStatus />
        {user && (
          <div className="space-y-1 border-t border-white/10 pt-3">
            <p className="truncate text-xs text-neutral-400" title={user.email ?? ''}>
              {fmt(t.auth.signedInAs, { e: user.email ?? '' })}
            </p>
            <button type="button" onClick={() => void signOut()} className="rounded text-xs font-semibold text-white underline focus-ring">
              {t.auth.signout}
            </button>
          </div>
        )}
        <Link href="/" className="block text-xs text-neutral-400 underline hover:text-white focus-ring">
          ← {n.back}
        </Link>
      </div>
    </nav>
  );
}

/** Shows the page only when the user may see it and their data has loaded. */
function Gate({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const { ready: authReady, user } = useAuth();
  const { ready, loadFailed } = useDesk();
  const router = useRouter();
  const path = usePathname();
  const mustSignIn = backendEnabled && authReady && !user;

  useEffect(() => {
    if (mustSignIn) router.replace(`/signin/?next=${encodeURIComponent(path)}`);
  }, [mustSignIn, router, path]);

  if (!authReady || mustSignIn || !ready) {
    return (
      <p role="status" className="py-24 text-center text-neutral-500">
        {t.auth.loading}
      </p>
    );
  }
  return (
    <>
      {!backendEnabled && (
        <p className="mb-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t.auth.notConfigured}</p>
      )}
      {loadFailed && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
          {t.auth.loadError}
        </p>
      )}
      {children}
    </>
  );
}

export function DeskShell({ children }: { children: ReactNode }) {
  return (
    <DeskProvider>
      <DeskUIProvider>
        <div className="md:grid md:min-h-screen md:grid-cols-[240px_minmax(0,1fr)]">
          <Sidebar />
          <div className="min-w-0">
            <div className="flex justify-end gap-1 px-4 pt-3 md:px-8">
              <ThemeLangButtons />
            </div>
            <main id="main" className="mx-auto max-w-6xl px-4 pb-16 pt-2 md:px-8">
              <Gate>{children}</Gate>
            </main>
          </div>
        </div>
      </DeskUIProvider>
    </DeskProvider>
  );
}
