'use client';

import Link from 'next/link';
import { siteConfig, whatsappChatUrl } from '@/config/site';
import { fmt, useApp } from '@/components/providers/Providers';
import { WhatsAppIcon } from '@/components/Icons';
import { Logo } from './Logo';

export function Footer() {
  const { t } = useApp();
  const links = [
    { href: '/privacy/', label: t.footer.privacy },
    { href: '/terms/', label: t.footer.terms },
    { href: '/refund/', label: t.footer.refund },
    { href: '/contact/', label: t.footer.contact },
    { href: '/about/', label: t.footer.about },
  ];
  return (
    <footer className="mt-24 border-t border-black/5 bg-white dark:border-white/10 dark:bg-neutral-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-neutral-600 dark:text-neutral-400">{t.footer.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded hover:underline focus-ring">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="space-y-2 text-sm not-italic">
          <a href={`mailto:${siteConfig.email}`} className="block rounded hover:underline focus-ring">
            {siteConfig.email}
          </a>
          <a href={`tel:+${siteConfig.whatsappNumber}`} className="block rounded hover:underline focus-ring">
            {siteConfig.phoneDisplay}
          </a>
        </address>
      </div>
      <div className="border-t border-black/5 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-neutral-500 dark:text-neutral-400 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights} · {fmt(t.footer.madeIn, { city: siteConfig.city })}
          </p>
          <p className="max-w-xl md:text-right">{siteConfig.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  const { t } = useApp();
  return (
    <a
      href={whatsappChatUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp}
      title={t.whatsapp}
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]/50"
    >
      <WhatsAppIcon />
    </a>
  );
}
