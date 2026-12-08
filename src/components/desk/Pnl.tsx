'use client';

import { useState, type FormEvent } from 'react';
import { fmt, useApp } from '@/components/providers/Providers';
import { inr, monthName, netOf, sortMonths } from '@/lib/desk/calc';
import { useDesk } from '@/lib/desk/store';
import { PageHead, ProfitBars, btnSmall, inputCls, labelCls, tdCls, thCls, useDeskUI } from './ui';

const empty = { m: '', o: '', s: '', c: '', p: '0', a: '0', r: '0' };
type Key = keyof typeof empty;

export function Pnl() {
  const { t, lang } = useApp();
  const d = t.desk.pnl;
  const { state, update } = useDesk();
  const { confirm } = useDeskUI();
  const [form, setForm] = useState(empty);
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';

  const rows = sortMonths(state.pnl);
  const total = rows.reduce((a, r) => a + netOf(r), 0);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const n = (k: Key) => parseFloat(form[k]) || 0;
    update((s) => {
      s.pnl = s.pnl.filter((r) => r.m !== form.m);
      s.pnl.push({ m: form.m, o: n('o'), s: n('s'), c: n('c'), p: n('p'), a: n('a'), r: n('r') });
    });
    setForm(empty);
  };

  const cols: [Key, string][] = [
    ['o', d.orders],
    ['s', d.settlement],
    ['c', d.cost],
    ['p', d.pack],
    ['a', d.ads],
    ['r', d.returns],
  ];

  return (
    <>
      <PageHead
        title={d.title}
        subtitle={rows.length ? fmt(d.summary, { n: rows.length, t: inr(total) }) + (state.sample ? d.sampleTag : '') : d.subtitleEmpty}
      />
      <section className="card mb-5 p-5 md:p-6">
        <h2 className="mb-4 text-lg font-semibold">{d.chart}</h2>
        <ProfitBars rows={rows} emptyText={t.desk.overview.noMonths} />
      </section>
      <section className="card p-5 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={thCls}>{d.month}</th>
                {cols.map(([k, l]) => (
                  <th key={k} className={`${thCls} text-right`}>
                    {l}
                  </th>
                ))}
                <th className={`${thCls} text-right`}>{d.net}</th>
                <th className={thCls}>
                  <span className="sr-only">{t.desk.common.delete}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((r) => {
                  const net = netOf(r);
                  return (
                    <tr key={r.m}>
                      <td className={`${tdCls} whitespace-nowrap`}>{monthName(r.m, locale)}</td>
                      {cols.map(([k]) => (
                        <td key={k} className={`${tdCls} text-right tabular-nums`}>
                          {(r[k as Exclude<Key, 'm'>] as number).toLocaleString('en-IN')}
                        </td>
                      ))}
                      <td className={`${tdCls} text-right font-bold tabular-nums ${net < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>
                        {inr(net)}
                      </td>
                      <td className={`${tdCls} text-right`}>
                        <button
                          type="button"
                          className={btnSmall}
                          onClick={() =>
                            confirm(fmt(d.deleteConfirm, { m: monthName(r.m, locale) }), () => update((s) => void (s.pnl = s.pnl.filter((x) => x.m !== r.m))))
                          }
                        >
                          {t.desk.common.delete}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-neutral-500">
                    {t.desk.overview.noMonths}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={add} className="mt-5 grid items-end gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <label className={labelCls}>
            {d.month}
            <input type="month" required value={form.m} onChange={(e) => setForm((f) => ({ ...f, m: e.target.value }))} className={inputCls} />
          </label>
          {cols.map(([k, l]) => (
            <label key={k} className={labelCls}>
              {l}
              <input
                type="number"
                min={0}
                step="any"
                required={k === 'o' || k === 's' || k === 'c'}
                value={form[k]}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                className={inputCls}
              />
            </label>
          ))}
          <button className="btn-primary min-h-[44px] px-5">{d.add}</button>
        </form>
        <p className="mt-4 text-xs text-neutral-500">{d.note}</p>
      </section>
    </>
  );
}
