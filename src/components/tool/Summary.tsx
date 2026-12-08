'use client';

import { countBy } from '@/lib/pdf/sort';
import type { LabelRecord } from '@/lib/pdf/types';

function CountList({ title, rows, unknown }: { title: string; rows: [string | null, number][]; unknown: string }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold">{title}</h4>
      <ul className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
        {rows.map(([name, n]) => (
          <li
            key={name ?? '__unknown'}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
              name === null ? 'bg-neutral-200 text-neutral-700 dark:bg-white/10 dark:text-neutral-300' : 'bg-accent/10 text-neutral-800 dark:text-neutral-100'
            }`}
          >
            <span className="max-w-[12rem] truncate">{name ?? unknown}</span>
            <span className="rounded-full bg-white px-1.5 font-bold text-accent dark:bg-neutral-900">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Summary({
  records,
  labels,
}: {
  records: LabelRecord[];
  labels: { summary: string; total: string; perSku: string; perCourier: string; unknown: string };
}) {
  return (
    <section aria-label={labels.summary} className="space-y-4">
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-bold text-accent">{records.length}</span>
        <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{labels.total}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <CountList title={labels.perSku} rows={countBy(records, 'sku')} unknown={labels.unknown} />
        <CountList title={labels.perCourier} rows={countBy(records, 'courier')} unknown={labels.unknown} />
      </div>
    </section>
  );
}
