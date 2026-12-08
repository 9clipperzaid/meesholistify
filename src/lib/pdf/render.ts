'use client';

import type { PDFDocumentProxy } from './pdfjs';
import type { Rect } from './types';

/** Renders one region of a page to a JPEG data URL, `cssWidth` pixels wide. */
export async function renderRegion(
  doc: PDFDocumentProxy,
  pageIndex: number,
  rect: Rect,
  cssWidth: number,
): Promise<{ url: string; width: number; height: number }> {
  const page = await doc.getPage(pageIndex + 1);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = (cssWidth * dpr) / rect.w;
  const viewport = page.getViewport({ scale });
  const [x1, y1, x2, y2] = viewport.convertToViewportRectangle([rect.x, rect.y, rect.x + rect.w, rect.y + rect.h]);
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  const width = Math.max(1, Math.round(Math.abs(x2 - x1)));
  const height = Math.max(1, Math.round(Math.abs(y2 - y1)));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  await page.render({ canvas, canvasContext: ctx, viewport, transform: [1, 0, 0, 1, -left, -top] }).promise;
  const url = canvas.toDataURL('image/jpeg', 0.82);
  canvas.width = canvas.height = 0; // free memory early on phones
  return { url, width, height };
}

/** Simple serial queue so pdf.js never renders two things at once. */
let chain: Promise<unknown> = Promise.resolve();
export function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const next = chain.then(job, job);
  chain = next.catch(() => undefined);
  return next;
}
