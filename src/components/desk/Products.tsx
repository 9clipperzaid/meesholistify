'use client';

import { useState, type FormEvent } from 'react';
import { fmt, useApp } from '@/components/providers/Providers';
import { LOW_STOCK, useDesk } from '@/lib/desk/store';
import { PageHead, btnSmall, inputCls, labelCls, tdCls, thCls, useDeskUI } from './ui';

const empty = { sku: '', name: '', cost: '', price: '', stock: '0' };

export function Products() {
  const { t } = useApp();
  const d = t.desk.products;
  const { state, update } = useDesk();
  const { confirm } = useDeskUI();
  const [form, setForm] = useState(empty);

  const add = (e: FormEvent) => {
    e.preventDefault();
    update((s) => {
      s.products.push({
        sku: form.sku.trim(),
        name: form.name.trim(),
        cost: parseFloat(form.cost) || 0,
        price: parseFloat(form.price) || 0,
        stock: parseFloat(form.stock) || 0,
      });
    });
    setForm(empty);
  };

  const fields = [
    ['sku', d.sku, 'text'],
    ['name', d.name, 'text'],
    ['cost', d.cost, 'number'],
    ['price', d.price, 'number'],
    ['stock', d.stock, 'number'],
  ] as const;

  return (
    <>
      <PageHead title={d.title} subtitle={d.subtitle} />
      <div className="card p-5 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={thCls}>{d.sku}</th>
                <th className={thCls}>{d.name}</th>
                <th className={`${thCls} text-right`}>{d.cost}</th>
                <th className={`${thCls} text-right`}>{d.price}</th>
                <th className={`${thCls} text-right`}>{d.margin}</th>
                <th className={`${thCls} text-right`}>{d.stock}</th>
                <th className={thCls}>
                  <span className="sr-only">{t.desk.common.delete}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {state.products.length ? (
                state.products.map((p, i) => {
                  const margin = p.price ? ((p.price - p.cost) / p.price) * 100 : 0;
                  const low = p.stock < LOW_STOCK;
                  return (
                    <tr key={`${p.sku}-${i}`}>
                      <td className={`${tdCls} font-medium`}>{p.sku}</td>
                      <td className={tdCls}>{p.name}</td>
                      <td className={`${tdCls} text-right tabular-nums`}>{p.cost}</td>
                      <td className={`${tdCls} text-right tabular-nums`}>{p.price}</td>
                      <td className={`${tdCls} text-right tabular-nums`}>{margin.toFixed(0)}%</td>
                      <td className={`${tdCls} text-right`}>
                        <input
                          type="number"
                          min={0}
                          aria-label={fmt(d.stockFor, { s: p.sku })}
                          value={p.stock}
                          onChange={(e) => update((s) => void (s.products[i].stock = parseFloat(e.target.value) || 0))}
                          className={`w-24 rounded-lg border border-black/15 bg-white px-2 py-1.5 text-right tabular-nums focus-ring dark:border-white/15 dark:bg-neutral-800 ${
                            low ? 'font-semibold text-red-600 dark:text-red-400' : ''
                          }`}
                        />
                      </td>
                      <td className={`${tdCls} text-right`}>
                        <button
                          type="button"
                          className={btnSmall}
                          onClick={() => confirm(fmt(d.deleteConfirm, { s: p.sku }), () => update((s) => void s.products.splice(i, 1)))}
                        >
                          {t.desk.common.delete}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-500">
                    {d.empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={add} className="mt-5 grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {fields.map(([k, label, type]) => (
            <label key={k} className={labelCls}>
              {label}
              <input
                type={type}
                required={k !== 'stock'}
                min={type === 'number' ? 0 : undefined}
                step={type === 'number' ? 'any' : undefined}
                value={form[k]}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                className={inputCls}
              />
            </label>
          ))}
          <button className="btn-primary min-h-[44px] px-5">{d.add}</button>
        </form>
      </div>
    </>
  );
}
