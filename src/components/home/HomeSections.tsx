'use client';

import Link from 'next/link';
import { useApp } from '@/components/providers/Providers';
import { ArrowIcon, CheckIcon } from '@/components/Icons';
import { inr, priceFor } from '@/lib/desk/calc';
import { sampleState } from '@/lib/desk/store';

/** Static preview of the price calculator, built from the real calculation. */
function MockCard() {
  const { t } = useApp();
  const m = t.home.mock;
  const r = priceFor(sampleState.calc);
  const row = (k: string) => r.rows.find(([key]) => key === k)?.[1] ?? 0;
  const lines: [string, number][] = [
    [m.cost, row('cost')],
    [m.comm, row('comm')],
    [m.gst, row('gstIn')],
    [m.profit, row('profit')],
  ];
  return (
    <div className="card relative p-6 md:p-7" aria-hidden>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold">{m.title}</span>
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-200 dark:bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-200 dark:bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        </span>
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{m.listAt}</p>
      <p className="text-6xl font-extrabold tabular-nums text-accent">{inr(Math.ceil(r.price))}</p>
      <p className="mt-1 text-sm text-neutral-500">
        {m.margin} {r.marginPct.toFixed(1)}%
      </p>
      <ul className="mt-5 space-y-2 text-sm">
        {lines.map(([l, v], i) => (
          <li key={l} className={`flex justify-between border-t border-black/5 pt-2 dark:border-white/10 ${i === lines.length - 1 ? 'font-bold' : ''}`}>
            <span>{l}</span>
            <span className="tabular-nums">
              {v < 0 ? '− ' : ''}
              {inr(Math.abs(v))}
            </span>
          </li>
        ))}
      </ul>
      <div className="absolute -bottom-4 -left-4 hidden rotate-[-4deg] rounded-xl border border-dashed border-accent bg-white px-3 py-2 text-xs font-semibold shadow-soft dark:bg-neutral-800 md:block">
        4×6 ✂ KRT-BL-01 · Delhivery
      </div>
    </div>
  );
}

export function HomeHero() {
  const { t } = useApp();
  const h = t.home;
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-12 pt-12 md:grid-cols-[1.15fr_1fr] md:pt-20">
      <div>
        <span className="pill-label normal-case tracking-normal">{h.badge}</span>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{h.title}</h1>
        <p className="mt-5 max-w-xl text-lg text-neutral-600 dark:text-neutral-400">{h.subtitle}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/dashboard/" className="btn-primary px-6 py-3.5">
            {h.cta} <ArrowIcon width={18} height={18} />
          </Link>
          <Link href="#tools" className="btn-secondary px-6 py-3.5 text-base">
            {h.secondary}
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-600 dark:text-neutral-400">
          {h.trust.map((x) => (
            <li key={x} className="flex items-center gap-1.5">
              <CheckIcon width={16} height={16} className="text-accent" />
              {x}
            </li>
          ))}
        </ul>
      </div>
      <MockCard />
    </section>
  );
}

export function Problems() {
  const { t } = useApp();
  const p = t.home.problems;
  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center">
        <h2 className="section-title">{p.title}</h2>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">{p.subtitle}</p>
      </div>
      <ul className="card mt-10 divide-y divide-black/5 dark:divide-white/10">
        {p.rows.map((r) => (
          <li key={r.pain} className="grid gap-2 p-5 md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-6">
            <span className="text-neutral-500 line-through decoration-neutral-300 dark:decoration-neutral-600">{r.pain}</span>
            <ArrowIcon className="hidden text-accent md:block" />
            <span className="flex gap-2 font-medium">
              <CheckIcon width={20} height={20} className="mt-0.5 shrink-0 text-accent" />
              {r.fix}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HowItWorks() {
  const { t } = useApp();
  const h = t.home.how;
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <div className="text-center">
        <span className="pill-label">{h.pill}</span>
        <h2 className="section-title mt-3">{h.title}</h2>
      </div>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {h.items.map((s, i) => (
          <li key={s.t} className="card p-6">
            <span className="text-3xl font-extrabold text-accent">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-3 text-xl font-semibold">{s.t}</h3>
            <p className="mt-1 text-neutral-600 dark:text-neutral-400">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Platforms() {
  const { t } = useApp();
  const p = t.home.platforms;
  const status = ['live', 'beta', 'beta', 'soon'] as const;
  const hrefs = ['/cropper/meesho/', '/cropper/flipkart/', '/cropper/amazon/', null];
  return (
    <section id="platforms" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <h2 className="section-title text-center">{p.title}</h2>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {p.items.map((x, i) => {
          const s = status[i];
          const body = (
            <>
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-neutral-900 text-lg font-bold text-white dark:bg-white dark:text-neutral-900">
                  {x.name[0]}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    s === 'live' ? 'bg-accent text-white' : s === 'beta' ? 'bg-accent/10 text-accent' : 'bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300'
                  }`}
                >
                  {p[s]}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{x.name}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{x.d}</p>
            </>
          );
          const href = hrefs[i];
          return (
            <li key={x.name}>
              {href ? (
                <Link href={href} className="card block h-full p-6 transition hover:-translate-y-0.5 focus-ring">
                  {body}
                </Link>
              ) : (
                <div className="card h-full p-6 opacity-80">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ToolGrid() {
  const { t } = useApp();
  const g = t.home.tools;
  const hrefs = [
    '/dashboard/templates/',
    '/dashboard/products/',
    '/tools/price-calculator/',
    '/dashboard/pnl/',
    '/tools/gst-calculator/',
    '/cropper/meesho/',
    '/cropper/flipkart/',
    '/tools/thank-you-card/',
  ];
  return (
    <section id="tools" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <div id="features" className="scroll-mt-24 text-center">
        <h2 className="section-title">{g.title}</h2>
        <p className="mt-3 text-neutral-600 dark:text-neutral-400">{g.subtitle}</p>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {g.items.map((x, i) => (
          <li key={x.t}>
            <Link href={hrefs[i]} className="card group block h-full p-6 transition hover:-translate-y-0.5 focus-ring">
              <span className="text-sm font-bold text-accent">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-lg font-semibold group-hover:underline">{x.t}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{x.d}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ClosingCta() {
  const { t } = useApp();
  const c = t.home.cta2;
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="rounded-card bg-neutral-900 px-6 py-14 text-center text-white dark:bg-neutral-800 md:px-12">
        <h2 className="section-title">{c.title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-neutral-300">{c.subtitle}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {c.primary} <ArrowIcon width={18} height={18} />
          </Link>
          <Link
            href="/cropper/meesho/"
            className="inline-flex items-center rounded-full border border-white/25 px-6 py-3.5 font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {c.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}
