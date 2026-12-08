'use client';

import type { LabelRecord } from './pdf/types';

export interface PickRow {
  sku: string;
  size: string;
  qty: number;
  orders: number;
}

/** Totals quantity per SKU + size across all labels. */
export function buildPicklist(records: LabelRecord[], unknownLabel: string): PickRow[] {
  const map = new Map<string, PickRow>();
  for (const rec of records) {
    const rows = rec.rows.length ? rec.rows : [{ sku: unknownLabel, size: '', qty: 1 }];
    for (const r of rows) {
      const key = `${r.sku}\u0000${r.size}`;
      const row = map.get(key) ?? { sku: r.sku, size: r.size, qty: 0, orders: 0 };
      row.qty += r.qty;
      row.orders += 1;
      map.set(key, row);
    }
  }
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  return [...map.values()].sort((a, b) => {
    if (a.sku === unknownLabel) return 1;
    if (b.sku === unknownLabel) return -1;
    return collator.compare(a.sku, b.sku) || collator.compare(a.size, b.size);
  });
}

export function picklistCsv(rows: PickRow[]): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [['SKU', 'Size', 'Quantity', 'Orders'].join(',')];
  for (const r of rows) lines.push([esc(r.sku), esc(r.size), r.qty, r.orders].join(','));
  // BOM so Excel opens it as UTF-8.
  return '﻿' + lines.join('\r\n');
}

/** Simple A4 picklist PDF. Text is limited to characters the standard font can draw. */
export async function picklistPdf(rows: PickRow[], title: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, grayscale } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const safe = (s: string) => s.replace(/[^\x20-\x7E]/g, '?');
  const W = 595.28;
  const H = 841.89;
  const M = 40;
  const cols = [M, M + 300, M + 390, M + 460];
  const rowH = 20;

  let page = doc.addPage([W, H]);
  let y = H - M;
  const header = () => {
    page.drawText(safe(title), { x: M, y, size: 16, font: bold });
    y -= 22;
    page.drawText(new Date().toLocaleString('en-IN'), { x: M, y, size: 9, font, color: grayscale(0.4) });
    y -= 24;
    ['SKU', 'Size', 'Qty', 'Orders'].forEach((h, i) => page.drawText(h, { x: cols[i], y, size: 10, font: bold }));
    y -= 8;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8 });
    y -= 14;
  };
  header();

  let total = 0;
  for (const r of rows) {
    if (y < M + rowH) {
      page = doc.addPage([W, H]);
      y = H - M;
      header();
    }
    let sku = safe(r.sku);
    while (sku.length > 3 && font.widthOfTextAtSize(sku, 10) > 290) sku = sku.slice(0, -2);
    if (sku !== safe(r.sku)) sku += '...';
    page.drawRectangle({ x: M, y: y - 2, width: 10, height: 10, borderWidth: 0.8, borderColor: grayscale(0.3) });
    page.drawText(sku, { x: M + 16, y, size: 10, font });
    page.drawText(safe(r.size) || '-', { x: cols[1], y, size: 10, font });
    page.drawText(String(r.qty), { x: cols[2], y, size: 10, font: bold });
    page.drawText(String(r.orders), { x: cols[3], y, size: 10, font });
    total += r.qty;
    y -= rowH;
  }
  y -= 6;
  page.drawLine({ start: { x: M, y: y + 14 }, end: { x: W - M, y: y + 14 }, thickness: 0.5, color: grayscale(0.6) });
  page.drawText(`Total units: ${total}`, { x: M, y, size: 11, font: bold });
  return doc.save();
}
