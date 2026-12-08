'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { PlatformConfig } from '@/config/platforms';
import { fmt, useApp } from '@/components/providers/Providers';
import {
  BagIcon,
  BoltIcon,
  CardIcon,
  CheckIcon,
  ChevronIcon,
  DevicesIcon,
  InfinityIcon,
  LayersIcon,
  LockIcon,
  PrinterIcon,
  SparkIcon,
  TagIcon,
} from '@/components/Icons';

export function Hero({ cfg }: { cfg: PlatformConfig }) {
  const { t } = useApp();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-12 text-center md:pt-16">
      <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-accent text-white shadow-soft">
        <BagIcon width={28} height={28} />
      </span>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{fmt(t.hero.title, { p: cfg.name })}</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-600 dark:text-neutral-400">{fmt(t.hero.subtitle, { p: cfg.name })}</p>
      {cfg.beta && (
        <p className="mx-auto mt-4 max-w-xl rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {fmt(t.hero.beta, { p: cfg.name })}
        </p>
      )}
    </div>
  );
}

function LabelIllustration() {
  return (
    <svg viewBox="0 0 320 260" className="h-auto w-full max-w-sm" role="img" aria-label="A full page with the shipping label cut out">
      <rect x="40" y="20" width="170" height="220" rx="10" className="fill-white stroke-neutral-300 dark:fill-neutral-800 dark:stroke-neutral-600" strokeWidth="2" />
      <rect x="56" y="140" width="138" height="8" rx="4" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="56" y="158" width="110" height="8" rx="4" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="56" y="176" width="124" height="8" rx="4" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="56" y="200" width="80" height="8" rx="4" className="fill-neutral-200 dark:fill-neutral-700" />
      <path d="M48 124h154" className="stroke-accent" strokeWidth="2" strokeDasharray="6 5" />
      <g transform="translate(140 34) rotate(8)">
        <rect width="150" height="104" rx="10" className="fill-white stroke-accent" strokeWidth="2.5" />
        <rect x="14" y="14" width="60" height="9" rx="4.5" className="fill-neutral-800 dark:fill-neutral-300" />
        <rect x="14" y="30" width="96" height="7" rx="3.5" className="fill-neutral-300" />
        <rect x="14" y="43" width="80" height="7" rx="3.5" className="fill-neutral-300" />
        {[0, 4, 7, 12, 15, 19, 24, 27, 31, 36, 39, 44, 48, 51, 56, 60, 63, 68, 72, 75, 80, 84, 87, 92, 96, 100, 105, 108, 113, 117].map((x, i) => (
          <rect key={x} x={14 + x} y="62" width={i % 3 === 0 ? 2.5 : 1.5} height="28" className="fill-neutral-800" />
        ))}
      </g>
      <g transform="translate(18 104)" className="text-accent">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="10" cy="32" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M16 15 34 26M16 27l18-11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function WhyUse() {
  const { t } = useApp();
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
      <div className="card grid place-items-center p-8">
        <LabelIllustration />
      </div>
      <div>
        <h2 className="section-title">{t.why.title}</h2>
        <ul className="mt-6 space-y-5">
          {t.why.points.map((p) => (
            <li key={p.t} className="flex gap-4">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-white">
                <CheckIcon width={18} height={18} />
              </span>
              <div>
                <h3 className="font-semibold">{p.t}</h3>
                <p className="text-neutral-600 dark:text-neutral-400">{p.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Benefits({ cfg }: { cfg: PlatformConfig }) {
  const { t } = useApp();
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <div className="text-center">
        <span className="pill-label">{t.benefits.pill}</span>
        <h2 className="section-title mx-auto mt-3 max-w-2xl">{t.benefits.title}</h2>
      </div>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.benefits.items.map((b, i) => (
          <li key={b.t} className="card p-6">
            <span className="text-3xl font-extrabold text-accent">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-3 text-lg font-semibold">{b.t}</h3>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{fmt(b.d, { p: cfg.name })}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const featureIcons = [InfinityIcon, BoltIcon, LockIcon, LayersIcon, SparkIcon, DevicesIcon];

export function Features() {
  const { t } = useApp();
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <div className="text-center">
        <h2 className="section-title">{t.features.title}</h2>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">{t.features.subtitle}</p>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {t.features.items.map((f, i) => {
          const Icon = featureIcons[i];
          return (
            <li key={f.t} className="card p-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
                <Icon />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.t}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{f.d}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PrinterCompare() {
  const { t } = useApp();
  const cols = [
    { ...t.compare.thermal, icon: TagIcon, highlight: true },
    { ...t.compare.a4, icon: PrinterIcon, highlight: false },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h2 className="section-title">{t.compare.title}</h2>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">{t.compare.subtitle}</p>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {cols.map((c) => (
          <div key={c.t} className={`card p-7 ${c.highlight ? 'ring-2 ring-accent' : ''}`}>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
                <c.icon />
              </span>
              <h3 className="text-xl font-semibold">{c.t}</h3>
            </div>
            <ul className="mt-5 space-y-3">
              {c.points.map((p) => (
                <li key={p} className="flex gap-3 text-neutral-700 dark:text-neutral-300">
                  <CheckIcon width={20} height={20} className="mt-0.5 shrink-0 text-accent" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Faq({ cfg }: { cfg: PlatformConfig }) {
  const { t } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h2 className="section-title text-center">{t.faq.title}</h2>
      <div className="mt-8 space-y-3">
        {t.faq.items.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={i} className="card overflow-hidden">
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold focus-ring"
                >
                  {fmt(f.q, { p: cfg.name })}
                  <ChevronIcon className={`shrink-0 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!isOpen} className="px-5 pb-5 text-neutral-600 dark:text-neutral-400">
                {fmt(f.a, { p: cfg.name })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function MoreTools({ current }: { current: string }) {
  const { t } = useApp();
  const tools = [
    { href: '/cropper/meesho/', id: 'meesho', icon: BagIcon, t: t.toolsMenu.meesho, d: t.home.tools.items[5].d },
    { href: '/cropper/flipkart/', id: 'flipkart', icon: TagIcon, ...t.more.items[0] },
    { href: '/cropper/amazon/', id: 'amazon', icon: TagIcon, ...t.more.items[1] },
    { href: '/tools/thank-you-card/', id: 'thankyou', icon: CardIcon, ...t.more.items[2] },
  ]
    .filter((x) => x.id !== current)
    .slice(0, 3);
  return (
    <section id="platforms" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <h2 className="section-title text-center">{t.more.title}</h2>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {tools.map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="card group block h-full p-6 transition hover:-translate-y-0.5 focus-ring">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
                <x.icon />
              </span>
              <h3 className="mt-4 text-lg font-semibold group-hover:underline">{x.t} →</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{x.d}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
