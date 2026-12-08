'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { useApp } from '@/components/providers/Providers';
import { useAuth } from '@/components/providers/AuthProvider';
import { backendEnabled } from '@/lib/supabase';
import { ArrowIcon, ChevronIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon } from '@/components/Icons';
import { Logo } from './Logo';

export function AnnouncementBar() {
  const { t } = useApp();
  return (
    <div className="bg-accent px-4 py-2 text-center text-[13px] font-medium text-white">
      <span>{t.announce}</span>{' '}
      <a
        href={siteConfig.whatsappCommunity}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-1 whitespace-nowrap rounded underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        {t.announceCta} →
      </a>
    </div>
  );
}

function useToolLinks() {
  const { t } = useApp();
  return [
    { href: '/cropper/meesho/', label: t.toolsMenu.meesho },
    { href: '/cropper/flipkart/', label: t.toolsMenu.flipkart },
    { href: '/cropper/amazon/', label: t.toolsMenu.amazon },
    { href: '/tools/price-calculator/', label: t.toolsMenu.price },
    { href: '/tools/gst-calculator/', label: t.toolsMenu.gst },
    { href: '/dashboard/', label: t.toolsMenu.dashboard },
    { href: '/extension/', label: t.toolsMenu.extension },
    { href: '/tools/thank-you-card/', label: t.toolsMenu.thankyou },
  ];
}

function ToolsDropdown() {
  const { t } = useApp();
  const links = useToolLinks();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className="nav-link flex items-center gap-1"
      >
        {t.nav.tools}
        <ChevronIcon width={16} height={16} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-black/5 bg-white p-2 shadow-soft dark:border-white/10 dark:bg-neutral-900">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm hover:bg-neutral-100 focus-ring dark:hover:bg-white/10"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ThemeLangButtons() {
  const { t, dark, toggleDark, lang, setLang } = useApp();
  return (
    <>
      <button
        type="button"
        onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
        aria-label={t.nav.langLabel}
        className="rounded-full px-3 py-1.5 text-sm font-medium hover:bg-black/5 focus-ring dark:hover:bg-white/10"
      >
        {t.nav.lang}
      </button>
      <button
        type="button"
        onClick={toggleDark}
        aria-label={t.nav.theme}
        aria-pressed={dark}
        className="rounded-full p-2 hover:bg-black/5 focus-ring dark:hover:bg-white/10"
      >
        {dark ? <SunIcon width={20} height={20} /> : <MoonIcon width={20} height={20} />}
      </button>
    </>
  );
}

export function Header() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const toolLinks = useToolLinks();

  const { user, signOut } = useAuth();
  // Signed-in users go straight to their dashboard; new visitors are asked to create a free account.
  const startHref = user || !backendEnabled ? '/dashboard/' : '/signup/';
  const startLabel = user ? t.auth.dashboard : t.nav.start;

  const nav = [
    { href: '/#how-it-works', label: t.nav.how },
    { href: '/#platforms', label: t.nav.platforms },
    { href: '/#features', label: t.nav.features },
    { href: '/pricing/', label: t.nav.pricing },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-canvas/85 backdrop-blur-md dark:border-white/10 dark:bg-neutral-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link">
              {n.label}
            </Link>
          ))}
          <ToolsDropdown />
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          <ThemeLangButtons />
          {user ? (
            <button type="button" onClick={() => void signOut()} className="nav-link">
              {t.auth.signout}
            </button>
          ) : (
            <Link href="/signin/" className="nav-link">
              {t.nav.signin}
            </Link>
          )}
          <Link href={startHref} className="btn-primary ml-1 px-4 py-2 text-sm">
            {startLabel} <ArrowIcon width={16} height={16} />
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeLangButtons />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((o) => !o)}
            className="rounded-full p-2 hover:bg-black/5 focus-ring dark:hover:bg-white/10"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-black/5 px-4 pb-5 pt-2 dark:border-white/10 lg:hidden">
          <ul className="flex flex-col">
            {[...nav, ...toolLinks, ...(user ? [] : [{ href: '/signin/', label: t.nav.signin }])].map((n) => (
              <li key={n.href + n.label}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 font-medium hover:bg-black/5 focus-ring dark:hover:bg-white/10">
                  {n.label}
                </Link>
              </li>
            ))}
            {user && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                  className="block w-full rounded-xl px-3 py-3 text-left font-medium hover:bg-black/5 focus-ring dark:hover:bg-white/10"
                >
                  {t.auth.signout}
                </button>
              </li>
            )}
          </ul>
          <Link href={startHref} onClick={() => setOpen(false)} className="btn-primary mt-3 w-full py-3">
            {startLabel} <ArrowIcon width={16} height={16} />
          </Link>
        </nav>
      )}
    </header>
  );
}
