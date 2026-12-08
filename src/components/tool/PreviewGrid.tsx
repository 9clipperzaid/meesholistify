'use client';

import { useEffect, useState } from 'react';
import type { PDFDocumentProxy } from '@/lib/pdf/pdfjs';
import { enqueue, renderRegion } from '@/lib/pdf/render';
import type { LabelRecord, Rect } from '@/lib/pdf/types';

const PAGE = 12;
const cache = new Map<string, string>();
const keyOf = (rec: LabelRecord, r: Rect) => `${rec.id}:${r.x.toFixed(1)},${r.y.toFixed(1)},${r.w.toFixed(1)},${r.h.toFixed(1)}`;

export function clearPreviewCache() {
  cache.clear();
}

export function PreviewGrid({
  records,
  docs,
  rectFor,
  unknown,
  showMoreText,
}: {
  records: LabelRecord[];
  docs: PDFDocumentProxy[];
  rectFor: (rec: LabelRecord) => Rect;
  unknown: string;
  showMoreText: string;
}) {
  const [limit, setLimit] = useState(PAGE);
  const [, force] = useState(0);
  const visible = records.slice(0, limit);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const rec of visible) {
        if (cancelled) return;
        const rect = rectFor(rec);
        const key = keyOf(rec, rect);
        if (cache.has(key) || !docs[rec.file]) continue;
        try {
          const { url } = await enqueue(() => renderRegion(docs[rec.file], rec.page, rect, 220));
          cache.set(key, url);
          if (!cancelled) force((n) => n + 1);
        } catch {
          /* page failed to render: leave the placeholder */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.map((r) => keyOf(r, rectFor(r))).join('|'), docs]);

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {visible.map((rec, i) => {
          const rect = rectFor(rec);
          const src = cache.get(keyOf(rec, rect));
          return (
            <li key={rec.id} className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-neutral-800">
              <div className="grid place-items-center bg-white p-1" style={{ aspectRatio: `${rect.w} / ${rect.h}` }}>
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={`Label ${i + 1}: ${rec.sku ?? unknown}`} className="h-full w-full object-contain" />
                ) : (
                  <div className="h-full w-full animate-pulse rounded bg-neutral-100" />
                )}
              </div>
              <div className="border-t border-black/5 px-2 py-1.5 text-[11px] leading-tight dark:border-white/10">
                <p className="truncate font-semibold" title={rec.sku ?? unknown}>
                  {i + 1}. {rec.sku ?? unknown}
                </p>
                <p className="truncate text-neutral-500 dark:text-neutral-400">{rec.courier ?? unknown}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {records.length > limit && (
        <div className="mt-3 text-center">
          <button type="button" className="btn-secondary" onClick={() => setLimit((l) => l + PAGE)}>
            {showMoreText} ({records.length - limit})
          </button>
        </div>
      )}
    </div>
  );
}
