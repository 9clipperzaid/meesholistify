'use client';

import { fmt, useApp } from '@/components/providers/Providers';
import { gstFor, inr, priceFor, type GstInputs, type PriceInputs } from '@/lib/desk/calc';
import { useDesk } from '@/lib/desk/store';
import { NumberField, PageHead } from './ui';

function Breakdown({ rows, boldLast = true }: { rows: [string, number][]; boldLast?: boolean }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {rows.map(([label, v], i) => (
          <tr key={label} className={`border-b border-black/5 last:border-0 dark:border-white/10 ${boldLast && i === rows.length - 1 ? 'font-bold' : ''}`}>
            <td className="py-2 pr-2">{label}</td>
            <td className="py-2 text-right tabular-nums">
              {v < 0 ? '− ' : ''}
              {inr(Math.abs(v))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const PRICE_KEYS: (keyof PriceInputs)[] = ['cost', 'pack', 'ship', 'comm', 'gst', 'tcs', 'tds', 'ret', 'retLoss', 'profit'];

export function PriceCalculator({ showHead = true }: { showHead?: boolean }) {
  const { t } = useApp();
  const d = t.desk.price;
  const { state, update } = useDesk();
  const r = priceFor(state.calc);

  return (
    <>
      {showHead && <PageHead title={d.title} subtitle={d.subtitle} />}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="card p-5 md:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {PRICE_KEYS.map((k) => (
              <NumberField
                key={k}
                id={`calc-${k}`}
                label={d.inputs[k]}
                value={state.calc[k]}
                onChange={(v) =>
                  update((s) => {
                    s.calc[k] = v;
                    s.calcUsed = true;
                  })
                }
              />
            ))}
          </div>
          <p className="mt-4 text-xs text-neutral-500">{d.note}</p>
        </div>
        <div className="card p-5 md:p-6" aria-live="polite">
          <p className="text-sm font-semibold text-neutral-500">{d.listAt}</p>
          <p className="my-2 text-6xl font-extrabold tabular-nums text-accent">{r.ok ? inr(Math.ceil(r.price)) : '—'}</p>
          <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
            {r.ok ? fmt(d.margin, { m: r.marginPct.toFixed(1), b: inr(Math.ceil(r.breakEven)) }) : d.impossible}
          </p>
          {r.ok && <Breakdown rows={r.rows.map(([k, v]) => [d.rows[k], v])} />}
        </div>
      </div>
    </>
  );
}

const GST_KEYS: (keyof GstInputs)[] = ['sales', 'rate', 'purch', 'prate'];

export function GstEstimate({ showHead = true }: { showHead?: boolean }) {
  const { t } = useApp();
  const d = t.desk.gst;
  const { state, update } = useDesk();
  const g = gstFor(state.gstIn);

  return (
    <>
      {showHead && <PageHead title={d.title} subtitle={d.subtitle} />}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="card p-5 md:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {GST_KEYS.map((k) => (
              <NumberField key={k} id={`gst-${k}`} label={d.inputs[k]} value={state.gstIn[k]} onChange={(v) => update((s) => void (s.gstIn[k] = v))} />
            ))}
          </div>
          <p className="mt-4 text-xs text-neutral-500">{d.inputNote}</p>
        </div>
        <div className="card p-5 md:p-6" aria-live="polite">
          <p className="text-sm font-semibold text-neutral-500">{d.big}</p>
          <p className="my-2 text-6xl font-extrabold tabular-nums text-accent">{inr(g.pay)}</p>
          <Breakdown
            rows={[
              [d.rows.out, g.out],
              [d.rows.itc, -g.itc],
              [d.rows.carry, g.carry],
              [d.rows.pay, g.pay],
            ]}
          />
          <p className="mt-4 text-xs text-neutral-500">{d.note}</p>
        </div>
      </div>
    </>
  );
}
