'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '@/components/providers/Providers';
import { inr, monthName, netOf, type PnlRow } from '@/lib/desk/calc';

/* ---------- toast + confirm dialog ---------- */

interface UICtx {
  toast: (text: string) => void;
  confirm: (text: string, onYes: () => void) => void;
}
const UI = createContext<UICtx | null>(null);

export function DeskUIProvider({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const [msg, setMsg] = useState<string | null>(null);
  const [ask, setAsk] = useState<{ text: string; onYes: () => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const yesBtn = useRef<HTMLButtonElement>(null);

  const toast = useCallback((text: string) => {
    setMsg(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 1800);
  }, []);
  const confirm = useCallback((text: string, onYes: () => void) => setAsk({ text, onYes }), []);

  useEffect(() => {
    if (!ask) return;
    yesBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAsk(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ask]);

  return (
    <UI.Provider value={{ toast, confirm }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-opacity dark:bg-white dark:text-neutral-900 ${
          msg ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {msg}
      </div>
      {ask && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setAsk(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="desk-dlg" className="card w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h2 id="desk-dlg" className="text-lg font-semibold">
              {ask.text}
            </h2>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setAsk(null)}>
                {t.desk.common.cancel}
              </button>
              <button
                ref={yesBtn}
                type="button"
                className="inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus-ring"
                onClick={() => {
                  ask.onYes();
                  setAsk(null);
                }}
              >
                {t.desk.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </UI.Provider>
  );
}

export function useDeskUI() {
  const ctx = useContext(UI);
  if (!ctx) throw new Error('useDeskUI must be used inside <DeskUIProvider>');
  return ctx;
}

/* ---------- small building blocks ---------- */

export function PageHead({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-neutral-600 dark:text-neutral-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const inputCls =
  'mt-1 block min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-base focus-ring dark:border-white/15 dark:bg-neutral-800';
export const labelCls = 'text-sm font-semibold';
export const thCls = 'whitespace-nowrap border-b border-black/10 px-2 py-2.5 text-left text-xs font-semibold text-neutral-500 dark:border-white/10 dark:text-neutral-400';
export const tdCls = 'border-b border-black/5 px-2 py-2.5 align-middle dark:border-white/10';
export const btnSmall = 'btn-secondary px-3 py-1.5 text-xs';

export function NumberField({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label htmlFor={id} className={labelCls}>
      {label}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="any"
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={inputCls}
      />
    </label>
  );
}

/** Horizontal bar chart of net profit per month. */
export function ProfitBars({ rows, emptyText }: { rows: PnlRow[]; emptyText: string }) {
  const { lang } = useApp();
  if (!rows.length) return <p className="py-8 text-center text-neutral-500">{emptyText}</p>;
  const max = Math.max(...rows.map((r) => Math.abs(netOf(r))), 1);
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const v = netOf(r);
        return (
          <li key={r.m} className="grid grid-cols-[64px_minmax(0,1fr)_88px] items-center gap-3 text-sm">
            <span>{monthName(r.m, lang === 'hi' ? 'hi-IN' : 'en-IN')}</span>
            <span className="h-5 overflow-hidden rounded-md bg-neutral-100 dark:bg-white/5">
              <span
                className={`block h-full rounded-md ${v < 0 ? 'bg-red-500' : 'bg-accent'}`}
                style={{ width: `${(Math.abs(v) / max) * 100}%` }}
              />
            </span>
            <span className={`text-right tabular-nums ${v < 0 ? 'text-red-600 dark:text-red-400' : ''}`}>{inr(v)}</span>
          </li>
        );
      })}
    </ul>
  );
}
