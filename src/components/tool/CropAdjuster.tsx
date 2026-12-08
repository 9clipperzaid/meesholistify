'use client';

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { PDFDocumentProxy } from '@/lib/pdf/pdfjs';
import { enqueue, renderRegion } from '@/lib/pdf/render';
import type { LabelRecord, RatioRect } from '@/lib/pdf/types';

type Mode = 'move' | 'nw' | 'ne' | 'sw' | 'se';
const MIN = 0.05;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function applyDrag(start: RatioRect, mode: Mode, dx: number, dy: number): RatioRect {
  let { x, y, w, h } = start;
  if (mode === 'move') {
    x = clamp(x + dx, 0, 1 - w);
    y = clamp(y + dy, 0, 1 - h);
    return { x, y, w, h };
  }
  let right = x + w;
  let bottom = y + h;
  if (mode.includes('w')) x = clamp(x + dx, 0, right - MIN);
  if (mode.includes('e')) right = clamp(right + dx, x + MIN, 1);
  if (mode.includes('n')) y = clamp(y + dy, 0, bottom - MIN);
  if (mode.includes('s')) bottom = clamp(bottom + dy, y + MIN, 1);
  return { x, y, w: right - x, h: bottom - y };
}

export function CropAdjuster({
  doc,
  record,
  initial,
  manualActive,
  labels,
  onApply,
  onReset,
}: {
  doc: PDFDocumentProxy;
  record: LabelRecord;
  initial: RatioRect;
  manualActive: boolean;
  labels: { hint: string; apply: string; reset: string; top: string; left: string; width: string; height: string; manualOn: string; autoOn: string };
  onApply: (r: RatioRect) => void;
  onReset: () => void;
}) {
  const [img, setImg] = useState<string | null>(null);
  const [box, setBox] = useState<RatioRect>(initial);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: Mode; px: number; py: number; start: RatioRect } | null>(null);

  useEffect(() => setBox(initial), [initial]);

  useEffect(() => {
    let alive = true;
    enqueue(() => renderRegion(doc, record.page, record.view, 520)).then(({ url }) => alive && setImg(url));
    return () => {
      alive = false;
    };
  }, [doc, record]);

  const onDown = (mode: Mode) => (e: RPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { mode, px: e.clientX, py: e.clientY, start: box };
  };
  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    const el = frame.current;
    if (!d || !el) return;
    const r = el.getBoundingClientRect();
    setBox(applyDrag(d.start, d.mode, (e.clientX - d.px) / r.width, (e.clientY - d.py) / r.height));
  };
  const onUp = () => {
    drag.current = null;
  };

  const pct = (v: number) => Math.round(v * 1000) / 10;
  const setField = (k: keyof RatioRect, value: string) => {
    const v = clamp(parseFloat(value) / 100, 0, 1);
    if (!Number.isFinite(v)) return;
    setBox((b) => {
      const n = { ...b, [k]: v };
      n.w = clamp(n.w, MIN, 1 - n.x);
      n.h = clamp(n.h, MIN, 1 - n.y);
      return n;
    });
  };

  const handle = 'absolute h-4 w-4 rounded-full border-2 border-white bg-accent shadow touch-none';

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,320px)_1fr]">
      <div
        ref={frame}
        className="relative mx-auto w-full max-w-[320px] select-none overflow-hidden rounded-lg border border-black/10 bg-white"
        style={{ aspectRatio: `${record.view.w} / ${record.view.h}` }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" className="pointer-events-none h-full w-full" draggable={false} />
        ) : (
          <div className="h-full w-full animate-pulse bg-neutral-100" />
        )}
        <div
          role="presentation"
          onPointerDown={onDown('move')}
          className="absolute cursor-move touch-none border-2 border-accent bg-accent/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
          style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
        >
          <span onPointerDown={onDown('nw')} className={`${handle} -left-2 -top-2 cursor-nwse-resize`} />
          <span onPointerDown={onDown('ne')} className={`${handle} -right-2 -top-2 cursor-nesw-resize`} />
          <span onPointerDown={onDown('sw')} className={`${handle} -bottom-2 -left-2 cursor-nesw-resize`} />
          <span onPointerDown={onDown('se')} className={`${handle} -bottom-2 -right-2 cursor-nwse-resize`} />
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{labels.hint}</p>
        <p className="text-xs font-semibold">
          <span className={`inline-block rounded-full px-2 py-0.5 ${manualActive ? 'bg-accent text-white' : 'bg-neutral-200 dark:bg-white/10'}`}>
            {manualActive ? labels.manualOn : labels.autoOn}
          </span>
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ['y', labels.top],
              ['x', labels.left],
              ['w', labels.width],
              ['h', labels.height],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="text-xs font-medium">
              {label}
              <input
                type="number"
                step={0.5}
                min={0}
                max={100}
                value={pct(box[k])}
                onChange={(e) => setField(k, e.target.value)}
                className="mt-1 w-full rounded-lg border border-black/15 bg-white px-2 py-1.5 text-sm focus-ring dark:border-white/15 dark:bg-neutral-800"
              />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary px-4 py-2 text-sm" onClick={() => onApply(box)}>
            {labels.apply}
          </button>
          <button type="button" className="btn-secondary" onClick={onReset} disabled={!manualActive}>
            {labels.reset}
          </button>
        </div>
      </div>
    </div>
  );
}
