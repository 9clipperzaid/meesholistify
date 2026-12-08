'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fmt, useApp } from '@/components/providers/Providers';
import { CheckIcon } from '@/components/Icons';
import { inr, monthName, netOf, sortMonths } from '@/lib/desk/calc';
import { LOW_STOCK, useDesk } from '@/lib/desk/store';
import { PageHead, ProfitBars, useDeskUI } from './ui';
import { newTemplateId } from './Templates';

export function Overview() {
  const { t, lang } = useApp();
  const d = t.desk.overview;
  const { state, update } = useDesk();
  const { confirm } = useDeskUI();
  const router = useRouter();
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';

  const rows = sortMonths(state.pnl);
  const last = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  const change = last && prev && netOf(prev) ? ((netOf(last) - netOf(prev)) / Math.abs(netOf(prev))) * 100 : null;
  const copies = state.templates.reduce((a, x) => a + (x.uses || 0), 0);
  const lowCount = state.products.filter((p) => p.stock < LOW_STOCK).length;
  const m = last ? monthName(last.m, locale) : '';

  const kpis = [
    {
      label: fmt(d.kpiProfit, { m }),
      value: last ? inr(netOf(last)) : '—',
      sub: change === null ? '' : fmt(d.vsLast, { arrow: change >= 0 ? '▲' : '▼', d: Math.abs(change).toFixed(0) }),
      accent: true,
    },
    {
      label: fmt(d.kpiOrders, { m }),
      value: last ? last.o.toLocaleString('en-IN') : '—',
      sub: last?.o ? fmt(d.perOrder, { v: inr(netOf(last) / last.o) }) : '',
    },
    { label: d.kpiTemplates, value: String(state.templates.length), sub: fmt(d.copiedTotal, { n: copies }) },
    { label: d.kpiLow, value: String(lowCount), sub: fmt(d.lowSub, { n: LOW_STOCK }), warn: lowCount > 0 },
  ];

  const top = [...state.templates].sort((a, b) => (b.uses || 0) - (a.uses || 0)).slice(0, 5);
  const steps = [state.templates.length > 0, state.products.length > 0, !!state.calcUsed, state.pnl.length > 0];

  const newTemplate = () => {
    const id = newTemplateId();
    update((s) => {
      s.templates.unshift({ id, name: t.desk.templates.untitled, uses: 0, f: { origin: 'India', pack: '1' } });
    });
    router.push(`/dashboard/templates/?id=${id}`);
  };

  return (
    <>
      <PageHead
        title={d.title}
        subtitle={d.subtitle}
        action={
          <button type="button" className="btn-primary px-5 py-2.5" onClick={newTemplate}>
            {d.newTemplate}
          </button>
        }
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{k.label}</p>
            <p className={`mt-1 text-3xl font-bold tabular-nums ${k.accent ? 'text-accent' : ''} ${k.warn ? 'text-red-600 dark:text-red-400' : ''}`}>{k.value}</p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-5 md:p-6">
          <h2 className="text-lg font-semibold">{d.profitByMonth}</h2>
          {state.sample && <p className="mb-3 text-xs text-neutral-500">{d.sampleNote}</p>}
          <div className="mt-3">
            <ProfitBars rows={rows.slice(-6)} emptyText={d.noMonths} />
          </div>
        </section>
        <section className="card p-5 md:p-6">
          <h2 className="text-lg font-semibold">{d.topTemplates}</h2>
          <ul className="mt-3">
            {top.length ? (
              top.map((x) => (
                <li key={x.id} className="flex justify-between gap-3 border-t border-black/5 py-3 dark:border-white/10">
                  <Link href={`/dashboard/templates/?id=${x.id}`} className="truncate rounded hover:underline focus-ring">
                    {x.name}
                  </Link>
                  <span className="shrink-0 text-sm text-neutral-500">{fmt(d.used, { n: x.uses || 0 })}</span>
                </li>
              ))
            ) : (
              <li className="py-3 text-neutral-500">{d.noTemplates}</li>
            )}
          </ul>
        </section>
      </div>

      <section className="card mt-5 p-5 md:p-6">
        <h2 className="text-lg font-semibold">{d.stepsTitle}</h2>
        <ol className="mt-3">
          {d.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 border-t border-black/5 py-3 dark:border-white/10">
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold ${
                  steps[i] ? 'border-accent bg-accent text-white' : 'border-black/15 dark:border-white/20'
                }`}
              >
                {steps[i] ? <CheckIcon width={14} height={14} /> : i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        {state.sample && (
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-black/5 pt-4 dark:border-white/10">
            <span className="text-sm text-neutral-500">{d.sampleData}</span>
            <button
              type="button"
              className="btn-secondary px-3 py-1.5 text-sm"
              onClick={() =>
                confirm(d.clearConfirm, () =>
                  update((s) => {
                    s.templates = [];
                    s.products = [];
                    s.pnl = [];
                    s.sample = false;
                  }),
                )
              }
            >
              {d.clearSample}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
