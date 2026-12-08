'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PlatformConfig } from '@/config/platforms';
import { fmt, useApp } from '@/components/providers/Providers';
import { CropIcon, FileIcon, ListIcon, ShieldIcon } from '@/components/Icons';
import { buildPdf, downloadBlob, effectiveLabelRect, outputFileName, planItems, rectToRatio } from '@/lib/pdf/build';
import { openPdf, parseDocument } from '@/lib/pdf/parse';
import type { PDFDocumentProxy } from '@/lib/pdf/pdfjs';
import { sortRecords } from '@/lib/pdf/sort';
import {
  LabelError,
  type InvoiceMode,
  type LabelRecord,
  type OutputLayout,
  type RatioRect,
  type SortMode,
  type WithInvoiceMode,
} from '@/lib/pdf/types';
import { buildPicklist, picklistCsv, picklistPdf } from '@/lib/picklist';
import { CropAdjuster } from './CropAdjuster';
import { Dropzone } from './Dropzone';
import { PillGroup } from './PillGroup';
import { PreviewGrid, clearPreviewCache } from './PreviewGrid';
import { Summary } from './Summary';

type Status = 'idle' | 'parsing' | 'ready' | 'building';

interface Options {
  invoiceMode: InvoiceMode;
  withMode: WithInvoiceMode;
  layout: OutputLayout;
  sort: SortMode;
}
const defaultOptions: Options = { invoiceMode: 'without', withMode: 'separate', layout: 'thermal', sort: 'sku' };

function readJson<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

function ProgressBar({ label, done, total }: { label: string; done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="space-y-1.5" role="status" aria-live="polite">
      <div className="flex justify-between text-sm font-medium">
        <span>{label}</span>
        <span className="tabular-nums text-neutral-500">{pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
        <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Panel({ icon, title, children, defaultOpen = false }: { icon: React.ReactNode; title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group rounded-2xl border border-black/10 dark:border-white/10">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 font-semibold focus-ring [&::-webkit-details-marker]:hidden">
        <span className="text-accent">{icon}</span>
        {title}
        <span aria-hidden className="ml-auto text-neutral-400 transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="border-t border-black/5 p-4 dark:border-white/10">{children}</div>
    </details>
  );
}

export function CropperTool({ cfg }: { cfg: PlatformConfig }) {
  const { t } = useApp();
  const tt = t.tool;
  const cropKey = `lc:${cfg.id}:crop`;

  const files = useRef<File[]>([]);
  const docs = useRef<PDFDocumentProxy[]>([]);
  const [fileInfo, setFileInfo] = useState<{ name: string; pages: number }[]>([]);
  const [records, setRecords] = useState<LabelRecord[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [opts, setOpts] = useState<Options>(defaultOptions);
  const [manual, setManual] = useState<RatioRect | null>(null);

  // Restore saved options and manual crop.
  useEffect(() => {
    const o = readJson<Options>('lc:opts');
    if (o) setOpts({ ...defaultOptions, ...o });
    setManual(readJson<RatioRect>(cropKey));
  }, [cropKey]);

  const setOpt = <K extends keyof Options>(k: K, v: Options[K]) =>
    setOpts((o) => {
      const n = { ...o, [k]: v };
      localStorage.setItem('lc:opts', JSON.stringify(n));
      return n;
    });

  const errorText = useCallback(
    (e: unknown) => {
      const code = e instanceof LabelError ? e.code : 'corrupt';
      const f = e instanceof LabelError ? (e.fileName ?? '') : '';
      return fmt(tt.errors[code], { f, p: cfg.name });
    },
    [tt, cfg.name],
  );

  const addFiles = async (list: File[]) => {
    setErrors([]);
    setNotice(null);
    setStatus('parsing');
    setProgress({ done: 0, total: 0 });

    const opened: { file: File; doc: PDFDocumentProxy }[] = [];
    const errs: string[] = [];
    for (const file of list) {
      try {
        opened.push({ file, doc: await openPdf(file) });
      } catch (e) {
        errs.push(errorText(e));
      }
    }
    const total = opened.reduce((s, o) => s + o.doc.numPages, 0);
    let done = 0;
    setProgress({ done, total });

    let order = records.length;
    const newRecords: LabelRecord[] = [];
    for (const { file, doc } of opened) {
      const index = files.current.length;
      files.current.push(file);
      docs.current.push(doc);
      const recs = await parseDocument(doc, index, order, cfg, () => {
        done++;
        if (done % 5 === 0 || done === total) setProgress({ done, total });
      });
      order += recs.length;
      newRecords.push(...recs);
      setFileInfo((f) => [...f, { name: file.name, pages: doc.numPages }]);
    }

    setErrors(errs);
    const all = [...records, ...newRecords];
    setRecords(all);
    setStatus(all.length ? 'ready' : 'idle');
  };

  const clearAll = () => {
    docs.current.forEach((d) => d.destroy());
    docs.current = [];
    files.current = [];
    clearPreviewCache();
    setFileInfo([]);
    setRecords([]);
    setErrors([]);
    setNotice(null);
    setStatus('idle');
  };

  useEffect(() => () => docs.current.forEach((d) => d.destroy()), []);

  const sorted = useMemo(() => sortRecords(records, opts.sort), [records, opts.sort]);
  const rectFor = useCallback((rec: LabelRecord) => effectiveLabelRect(rec, manual), [manual]);
  const detectedCount = useMemo(() => records.filter((r) => r.detected).length, [records]);
  const first = records[0];
  const adjusterInitial = useMemo(
    () => (manual ?? (first ? rectToRatio(first.view, first.labelRect) : { x: 0, y: 0, w: 1, h: 0.5 })),
    [manual, first],
  );

  const applyManual = (r: RatioRect) => {
    setManual(r);
    localStorage.setItem(cropKey, JSON.stringify(r));
  };
  const resetManual = () => {
    setManual(null);
    localStorage.removeItem(cropKey);
  };

  const download = async () => {
    setErrors([]);
    setNotice(null);
    setStatus('building');
    const items = planItems(sorted, opts.invoiceMode, opts.withMode, manual);
    setProgress({ done: 0, total: items.length });
    try {
      const bytes = await buildPdf(
        { files: files.current, items, layout: opts.layout, autoRotate: cfg.crop.autoRotate, title: `${cfg.name} labels` },
        (done, total) => setProgress({ done, total }),
      );
      downloadBlob(bytes as BlobPart, 'application/pdf', outputFileName(cfg));
      setNotice(tt.done);
    } catch (e) {
      console.error(e);
      setErrors([tt.errors.buildFailed]);
    } finally {
      setStatus('ready');
    }
  };

  const picklist = useMemo(() => buildPicklist(sorted, tt.unknown), [sorted, tt.unknown]);
  const downloadCsv = () => downloadBlob(picklistCsv(picklist), 'text/csv;charset=utf-8', outputFileName(cfg, 'csv', '-picklist'));
  const downloadPicklistPdf = async () => {
    const bytes = await picklistPdf(picklist, `${cfg.name} picklist`);
    downloadBlob(bytes as BlobPart, 'application/pdf', outputFileName(cfg, 'pdf', '-picklist'));
  };

  const busy = status === 'parsing' || status === 'building';
  const hasFiles = records.length > 0;

  return (
    <div id="tool" className="card scroll-mt-24 p-4 sm:p-6 md:p-8">
      <div className="space-y-6">
        {!hasFiles && status !== 'parsing' ? (
          <Dropzone title={fmt(tt.dropTitle, { p: cfg.name })} hint={tt.dropHint} activeText={tt.dropActive} onFiles={addFiles} />
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{tt.files}</h3>
              <button type="button" onClick={clearAll} disabled={busy} className="btn-secondary px-3 py-1.5 text-xs">
                {tt.clear}
              </button>
            </div>
            <ul className="space-y-1.5">
              {fileInfo.map((f, i) => (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-sm dark:bg-white/5">
                  <FileIcon width={18} height={18} className="shrink-0 text-accent" />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span className="shrink-0 text-xs text-neutral-500">
                    {f.pages} {tt.pages}
                  </span>
                </li>
              ))}
            </ul>
            <Dropzone compact disabled={busy} title={tt.addMore} hint={tt.dropHint} activeText={tt.dropActive} onFiles={addFiles} />
          </div>
        )}

        {busy && (
          <ProgressBar label={status === 'parsing' ? tt.reading : tt.building} done={progress.done} total={progress.total} />
        )}

        {errors.length > 0 && (
          <div role="alert" className="space-y-1 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
            {errors.map((e, i) => (
              <p key={i}>{e}</p>
            ))}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-3">
          <PillGroup
            legend={tt.invoiceMode}
            name="invoice"
            value={opts.invoiceMode}
            onChange={(v) => setOpt('invoiceMode', v)}
            options={[
              { value: 'without', label: tt.without },
              { value: 'with', label: tt.with },
            ]}
          />
          <PillGroup
            legend={tt.layout}
            name="layout"
            value={opts.layout}
            onChange={(v) => setOpt('layout', v)}
            options={[
              { value: 'thermal', label: tt.thermal },
              { value: 'a4', label: tt.a4 },
              { value: 'a4x10', label: tt.a4x10 },
            ]}
          />
          <PillGroup
            legend={tt.sortBy}
            name="sort"
            value={opts.sort}
            onChange={(v) => setOpt('sort', v)}
            hint={tt.sortHint[opts.sort]}
            options={[
              { value: 'original', label: tt.original },
              { value: 'sku', label: tt.sku },
              { value: 'courier', label: tt.courier },
            ]}
          />
        </div>
        {opts.invoiceMode === 'with' && (
          <PillGroup
            legend={tt.withMode}
            name="withMode"
            value={opts.withMode}
            onChange={(v) => setOpt('withMode', v)}
            options={[
              { value: 'separate', label: tt.separate },
              { value: 'full', label: tt.fullPage },
            ]}
          />
        )}

        {hasFiles && status !== 'parsing' && (
          <div className="space-y-3">
            <Summary records={records} labels={tt} />
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {fmt(tt.detectedNote, { n: detectedCount, total: records.length })}
            </p>

            <Panel icon={<CropIcon width={18} height={18} />} title={`${tt.preview}${manual ? ` · ${tt.manualOn}` : ''}`} defaultOpen>
              <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">{tt.previewHint}</p>
              <PreviewGrid records={sorted} docs={docs.current} rectFor={rectFor} unknown={tt.unknown} showMoreText={tt.showMore} />
            </Panel>

            {first && docs.current[first.file] && (
              <Panel icon={<CropIcon width={18} height={18} />} title={tt.adjust}>
                <CropAdjuster
                  doc={docs.current[first.file]}
                  record={first}
                  initial={adjusterInitial}
                  manualActive={!!manual}
                  onApply={applyManual}
                  onReset={resetManual}
                  labels={{
                    hint: tt.adjustHint,
                    apply: tt.apply,
                    reset: tt.resetAuto,
                    top: tt.boxTop,
                    left: tt.boxLeft,
                    width: tt.boxWidth,
                    height: tt.boxHeight,
                    manualOn: tt.manualOn,
                    autoOn: tt.autoOn,
                  }}
                />
              </Panel>
            )}

            <Panel icon={<ListIcon width={18} height={18} />} title={tt.picklist}>
              <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">{tt.picklistHint}</p>
              <div className="mb-3 max-h-60 overflow-auto rounded-xl border border-black/5 dark:border-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-neutral-50 dark:bg-neutral-800">
                    <tr>
                      <th scope="col" className="px-3 py-2">SKU</th>
                      <th scope="col" className="px-3 py-2">Size</th>
                      <th scope="col" className="px-3 py-2 text-right">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {picklist.map((r) => (
                      <tr key={r.sku + r.size} className="border-t border-black/5 dark:border-white/10">
                        <td className="max-w-[14rem] truncate px-3 py-1.5">{r.sku}</td>
                        <td className="px-3 py-1.5">{r.size || '–'}</td>
                        <td className="px-3 py-1.5 text-right font-semibold tabular-nums">{r.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary" onClick={downloadCsv}>
                  {tt.picklistCsv}
                </button>
                <button type="button" className="btn-secondary" onClick={downloadPicklistPdf}>
                  {tt.picklistPdf}
                </button>
              </div>
            </Panel>
          </div>
        )}

        {notice && (
          <p role="status" className="rounded-2xl bg-green-50 p-3 text-center text-sm font-medium text-green-800 dark:bg-green-950/40 dark:text-green-200">
            {notice}
          </p>
        )}

        <div className="space-y-3">
          <button type="button" onClick={download} disabled={!hasFiles || busy} className="btn-primary w-full py-4 text-base">
            {hasFiles ? fmt(tt.downloadCount, { n: records.length }) : tt.download}
          </button>
          <p className="flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
            <ShieldIcon width={18} height={18} className="text-accent" />
            {tt.privacy}
          </p>
        </div>
      </div>
    </div>
  );
}
