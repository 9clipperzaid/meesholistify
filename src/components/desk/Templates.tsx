'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { useEffect, useState } from 'react';
import { fmt, useApp } from '@/components/providers/Providers';
import { TEMPLATE_FIELDS, WIDE_FIELDS, useDesk, type TemplateField } from '@/lib/desk/store';
import { PageHead, inputCls, useDeskUI } from './ui';

export const newTemplateId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function Templates() {
  const { t } = useApp();
  const d = t.desk.templates;
  const router = useRouter();
  const { state, update } = useDesk();
  const { toast, confirm } = useDeskUI();
  const [cur, setCur] = useState<string | null>(null);
  const [q, setQ] = useState('');

  // ?id=... opens a template (links from the overview page).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    if (id) setCur(id);
  }, []);

  const current = state.templates.find((x) => x.id === cur) ?? state.templates[0];
  const list = state.templates.filter((x) => `${x.name} ${x.f.title ?? ''}`.toLowerCase().includes(q.toLowerCase()));

  const create = () => {
    const id = newTemplateId();
    update((s) => {
      s.templates.unshift({ id, name: d.untitled, uses: 0, f: { origin: 'India', pack: '1' } });
    });
    setCur(id);
  };

  const edit = (fn: (x: (typeof state.templates)[number]) => void) =>
    current &&
    update((s) => {
      const x = s.templates.find((y) => y.id === current.id);
      if (x) fn(x);
    });

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(fmt(d.copied, { l: label }));
      edit((x) => {
        x.uses = (x.uses || 0) + 1;
      });
    } catch {
      toast(d.copyBlocked);
    }
  };

  return (
    <>
      <PageHead
        title={d.title}
        subtitle={d.subtitle}
        action={
          <button type="button" className="btn-primary px-5 py-2.5" onClick={create}>
            {d.new}
          </button>
        }
      />
      <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-accent/10 px-4 py-3 text-sm">
        <span>{d.extensionHint}</span>
        {siteConfig.chromeStoreUrl ? (
          <a href={siteConfig.chromeStoreUrl} target="_blank" rel="noopener noreferrer" className="rounded font-semibold text-accent underline focus-ring">
            {d.addToChrome} →
          </a>
        ) : (
          <>
            <a
              href={siteConfig.extensionZip}
              download
              onClick={() => setTimeout(() => router.push('/extension/#install'), 400)}
              className="rounded font-semibold text-accent underline focus-ring"
            >
              {d.downloadExtension} ↓
            </a>
            <Link href="/extension/#install" className="rounded underline focus-ring">
              {d.howToInstall}
            </Link>
          </>
        )}
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="card p-4">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.search} aria-label={d.search} className={inputCls} />
          <ul className="mt-3 max-h-[60vh] space-y-1 overflow-auto">
            {list.length ? (
              list.map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => setCur(x.id)}
                    aria-current={x.id === current?.id}
                    className={`block w-full rounded-xl border px-3 py-2.5 text-left focus-ring ${
                      x.id === current?.id ? 'border-accent bg-accent/5' : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="block truncate font-semibold">{x.name}</span>
                    <span className="block truncate text-xs text-neutral-500">
                      {x.f.category || d.noCategory} · {fmt(t.desk.overview.used, { n: x.uses || 0 })}
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="py-8 text-center text-sm text-neutral-500">{d.noMatch}</li>
            )}
          </ul>
        </div>

        <div className="card p-5 md:p-6">
          {!current ? (
            <div className="py-10 text-center">
              <h2 className="text-xl font-semibold">{d.emptyTitle}</h2>
              <p className="mt-2 text-neutral-500">{d.emptyText}</p>
              <button type="button" className="btn-primary mt-5 px-5 py-2.5" onClick={create}>
                {d.create}
              </button>
            </div>
          ) : (
            <>
              <label className="text-sm font-semibold" htmlFor="tpl-name">
                {d.name}
              </label>
              <input id="tpl-name" value={current.name} onChange={(e) => edit((x) => void (x.name = e.target.value))} className={inputCls} />

              <div className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                {TEMPLATE_FIELDS.map((k: TemplateField) => {
                  const label = d.fields[k];
                  const value = current.f[k] ?? '';
                  const id = `tpl-${k}`;
                  return (
                    <div key={k} className={WIDE_FIELDS.includes(k) ? 'sm:col-span-2' : ''}>
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={id} className="text-sm font-semibold">
                          {label}
                        </label>
                        <button
                          type="button"
                          className="rounded px-1 text-sm font-semibold text-accent hover:underline focus-ring"
                          aria-label={`${d.copy}: ${label}`}
                          onClick={() => (value ? copy(value, label) : toast(d.emptyField))}
                        >
                          {d.copy}
                        </button>
                      </div>
                      {k === 'desc' ? (
                        <textarea id={id} rows={4} value={value} onChange={(e) => edit((x) => void (x.f[k] = e.target.value))} className={inputCls} />
                      ) : (
                        <input id={id} value={value} onChange={(e) => edit((x) => void (x.f[k] = e.target.value))} className={inputCls} />
                      )}
                    </div>
                  );
                })}
              </div>

              {current.captured && current.captured.length > 0 && (
                <details className="mt-6 rounded-2xl border border-black/10 dark:border-white/10">
                  <summary className="cursor-pointer rounded-2xl px-4 py-3 text-sm font-semibold focus-ring">
                    {fmt(d.captured, { n: current.captured.length })}
                  </summary>
                  <div className="space-y-3 border-t border-black/5 p-4 dark:border-white/10">
                    <p className="text-xs text-neutral-500">{d.capturedHint}</p>
                    {current.captured.map((c, i) => {
                      const id = `cap-${i}`;
                      return (
                        <div key={`${c.key}-${i}`} className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                          <label htmlFor={id} className="text-sm font-semibold capitalize">
                            {c.key}
                            {typeof c.value === 'boolean' ? (
                              <select
                                id={id}
                                value={c.value ? '1' : '0'}
                                onChange={(e) => edit((x) => void (x.captured![i].value = e.target.value === '1'))}
                                className={inputCls}
                              >
                                <option value="1">{d.yes}</option>
                                <option value="0">{d.no}</option>
                              </select>
                            ) : (
                              <input id={id} value={c.value} onChange={(e) => edit((x) => void (x.captured![i].value = e.target.value))} className={inputCls} />
                            )}
                          </label>
                          <button type="button" className="btn-secondary min-h-[44px]" onClick={() => edit((x) => void x.captured!.splice(i, 1))}>
                            {d.removeField}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </details>
              )}

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-primary px-5 py-2.5"
                  onClick={() =>
                    copy(
                      TEMPLATE_FIELDS.filter((k) => current.f[k])
                        .map((k) => `${d.fields[k]}: ${current.f[k]}`)
                        .join('\n'),
                      d.listing,
                    )
                  }
                >
                  {d.copyAll}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    const id = newTemplateId();
                    update((s) => {
                      s.templates.unshift({ ...structuredClone(current), id, name: `${current.name} ${d.copySuffix}`, uses: 0 });
                    });
                    setCur(id);
                  }}
                >
                  {d.duplicate}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    confirm(fmt(d.deleteConfirm, { n: current.name }), () => {
                      update((s) => {
                        s.templates = s.templates.filter((x) => x.id !== current.id);
                      });
                      setCur(null);
                    })
                  }
                >
                  {t.desk.common.delete}
                </button>
              </div>
              <p className="mt-4 text-xs text-neutral-500">{d.note}</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
