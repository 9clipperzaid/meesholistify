'use client';

import type { PlatformConfig } from '@/config/platforms';
import type {
  BuildItem,
  BuildMessage,
  BuildRequest,
  InvoiceMode,
  LabelRecord,
  Rect,
  RatioRect,
  WithInvoiceMode,
} from './types';

/** Converts a top-left ratio box (manual crop) into a PDF-space rect for a given page. */
export function ratioToRect(view: Rect, r: RatioRect): Rect {
  return {
    x: view.x + r.x * view.w,
    y: view.y + (1 - r.y - r.h) * view.h,
    w: r.w * view.w,
    h: r.h * view.h,
  };
}

export function rectToRatio(view: Rect, r: Rect): RatioRect {
  return {
    x: (r.x - view.x) / view.w,
    y: 1 - (r.y + r.h - view.y) / view.h,
    w: r.w / view.w,
    h: r.h / view.h,
  };
}

export function effectiveLabelRect(rec: LabelRecord, manual: RatioRect | null): Rect {
  return manual ? ratioToRect(rec.view, manual) : rec.labelRect;
}

/** Turns sorted records + options into the list of boxes to place in the output. */
export function planItems(
  records: LabelRecord[],
  invoiceMode: InvoiceMode,
  withMode: WithInvoiceMode,
  manual: RatioRect | null,
): BuildItem[] {
  const items: BuildItem[] = [];
  for (const rec of records) {
    const label = effectiveLabelRect(rec, manual);
    if (invoiceMode === 'with' && withMode === 'full') {
      items.push({ file: rec.file, page: rec.page, rect: rec.view, kind: 'full' });
      continue;
    }
    items.push({ file: rec.file, page: rec.page, rect: label, kind: 'label' });
    if (invoiceMode === 'with') {
      const v = rec.view;
      const h = label.y - v.y;
      if (h > 20) items.push({ file: rec.file, page: rec.page, rect: { x: v.x, y: v.y, w: v.w, h }, kind: 'invoice' });
    }
  }
  return items;
}

export function buildPdf(
  req: BuildRequest,
  onProgress: (done: number, total: number) => void,
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../../workers/build.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<BuildMessage>) => {
      const msg = e.data;
      if (msg.type === 'progress') onProgress(msg.done, msg.total);
      else {
        worker.terminate();
        if (msg.type === 'done') resolve(msg.bytes);
        else reject(new Error(msg.message));
      }
    };
    worker.onerror = (e) => {
      worker.terminate();
      reject(new Error(e.message || 'Worker failed'));
    };
    worker.postMessage(req);
  });
}

/** <prefix>-YYYY-MM-DD-HHmm.<ext> in local time. */
export function outputFileName(cfg: PlatformConfig, ext = 'pdf', suffix = ''): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  return `${cfg.filePrefix}${suffix}-${stamp}.${ext}`;
}

export function downloadBlob(data: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
