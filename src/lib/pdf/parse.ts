'use client';

import type { PlatformConfig } from '@/config/platforms';
import { loadPdfjs, type PDFDocumentProxy, type PDFPageProxy } from './pdfjs';
import { LabelError, type LabelRecord, type ProductRow, type Rect } from './types';

interface Item {
  str: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Line {
  y: number;
  items: Item[];
  text: string;
}

const MAX_ROWS = 12;

/** Quick checks that do not need pdf.js. */
async function assertLooksLikePdf(file: File) {
  const nameOk = /\.pdf$/i.test(file.name) || file.type === 'application/pdf';
  if (!nameOk) throw new LabelError('notPdf', file.name);
  if (file.size === 0) throw new LabelError('empty', file.name);
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const text = String.fromCharCode(...head);
  if (!text.includes('%PDF')) throw new LabelError('notPdf', file.name);
}

export async function openPdf(file: File): Promise<PDFDocumentProxy> {
  await assertLooksLikePdf(file);
  const pdfjs = await loadPdfjs();
  // pdf.js takes ownership of (detaches) the buffer, so give it a fresh copy.
  const data = new Uint8Array(await file.arrayBuffer());
  try {
    const doc = await pdfjs.getDocument({ data }).promise;
    if (doc.numPages === 0) {
      await doc.destroy();
      throw new LabelError('empty', file.name);
    }
    return doc;
  } catch (err) {
    if (err instanceof LabelError) throw err;
    const name = (err as { name?: string })?.name;
    if (name === 'PasswordException') throw new LabelError('encrypted', file.name);
    throw new LabelError('corrupt', file.name);
  }
}

async function getItems(page: PDFPageProxy): Promise<Item[]> {
  const content = await page.getTextContent();
  const items: Item[] = [];
  for (const raw of content.items) {
    if (!('str' in raw)) continue;
    const str = raw.str.trim();
    if (!str) continue;
    const t = raw.transform as number[];
    items.push({ str, x: t[4], y: t[5], w: raw.width, h: raw.height || Math.abs(t[3]) || 8 });
  }
  return items;
}

/** Groups text items into visual lines, top to bottom. */
function toLines(items: Item[], tol = 3): Line[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Line[] = [];
  for (const it of sorted) {
    const line = lines.find((l) => Math.abs(l.y - it.y) <= tol);
    if (line) line.items.push(it);
    else lines.push({ y: it.y, items: [it], text: '' });
  }
  for (const l of lines) {
    l.items.sort((a, b) => a.x - b.x);
    l.text = l.items.map((i) => i.str).join(' ');
  }
  return lines;
}

/** Top edge (PDF y) of the highest invoice marker, or null. */
function findInvoiceTop(lines: Line[], cfg: PlatformConfig): number | null {
  let best: number | null = null;
  for (const line of lines) {
    if (cfg.invoiceMarkers.some((re) => re.test(line.text))) {
      const top = line.y + Math.max(...line.items.map((i) => i.h));
      if (best === null || top > best) best = top;
    }
  }
  return best;
}

/** Reads SKU / Size / Qty from the product table, including several product rows. */
function parseTable(items: Item[], cfg: PlatformConfig): ProductRow[] {
  const header = items.find((i) => cfg.table.sku.test(i.str));
  if (!header) return [];

  const headerCells = items.filter((i) => Math.abs(i.y - header.y) <= 3).sort((a, b) => a.x - b.x);
  const colOf = (x: number) => {
    let idx = -1;
    for (let c = 0; c < headerCells.length; c++) if (x >= headerCells[c].x - 15) idx = c;
    return idx;
  };
  const skuCol = headerCells.indexOf(header);
  const sizeCol = headerCells.findIndex((c) => cfg.table.size.test(c.str));
  const qtyCol = headerCells.findIndex((c) => cfg.table.qty.test(c.str));

  const below = items.filter((i) => i.y < header.y - 2 && i.y > header.y - cfg.table.depthPt);
  const lines = toLines(below);

  const rows: ProductRow[] = [];
  let lastY = header.y;
  for (const line of lines) {
    if (lastY - line.y > 40) break; // big vertical gap: table ended
    if (/^total\b/i.test(line.text)) break;
    const cells = new Map<number, string>();
    for (const it of line.items) {
      const c = colOf(it.x);
      if (c < 0) continue;
      cells.set(c, [cells.get(c), it.str].filter(Boolean).join(' '));
    }
    const sku = cells.get(skuCol)?.trim() ?? '';
    const size = sizeCol >= 0 ? (cells.get(sizeCol)?.trim() ?? '') : '';
    const qtyText = qtyCol >= 0 ? (cells.get(qtyCol)?.trim() ?? '') : '';
    if (!sku && !size && !qtyText) break;

    const qty = parseInt(qtyText, 10);
    if (rows.length && !qtyText && sku) {
      rows[rows.length - 1].sku += sku; // long SKU wrapped onto the next line
    } else if (sku) {
      rows.push({ sku, size, qty: Number.isFinite(qty) && qty > 0 ? qty : 1 });
    }
    lastY = line.y;
    if (rows.length >= MAX_ROWS) break;
  }
  return rows;
}

function findCourier(text: string, cfg: PlatformConfig): string | null {
  for (const c of cfg.couriers) if (c.match.test(text)) return c.name;
  return null;
}

function findOrderId(text: string, cfg: PlatformConfig): string | null {
  for (const re of cfg.orderId) {
    const m = text.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export function viewRect(view: number[]): Rect {
  return { x: view[0], y: view[1], w: view[2] - view[0], h: view[3] - view[1] };
}

/** Label box from the config ratios, with the bottom edge from text when available. */
function labelRectFor(view: Rect, cfg: PlatformConfig, invoiceTop: number | null): Rect {
  const { top, left, right, fallbackBottom, markerGapPt } = cfg.crop;
  const x = view.x + left * view.w;
  const w = (right - left) * view.w;
  const yTop = view.y + (1 - top) * view.h;
  let yBottom = view.y + (1 - fallbackBottom) * view.h;
  if (invoiceTop !== null) {
    const fromText = invoiceTop + markerGapPt;
    // Ignore a marker that would give an implausibly small or large label.
    if (fromText < yTop - view.h * 0.15 && fromText > view.y + view.h * 0.05) yBottom = fromText;
  }
  return { x, y: yBottom, w, h: yTop - yBottom };
}

export async function parsePage(
  doc: PDFDocumentProxy,
  pageIndex: number,
  fileIndex: number,
  order: number,
  cfg: PlatformConfig,
): Promise<LabelRecord> {
  const page = await doc.getPage(pageIndex + 1);
  const view = viewRect(page.view);
  let items: Item[] = [];
  try {
    items = await getItems(page);
  } catch {
    items = [];
  }
  const lines = toLines(items);
  const invoiceTop = findInvoiceTop(lines, cfg);
  const labelRect = labelRectFor(view, cfg, invoiceTop);

  const allText = lines.map((l) => l.text).join('\n');
  const labelText = lines
    .filter((l) => l.y >= labelRect.y)
    .map((l) => l.text)
    .join('\n');

  let rows = parseTable(items, cfg);
  if (!rows.length) {
    const m = allText.match(cfg.skuInline);
    if (m?.[1]) rows = [{ sku: m[1], size: '', qty: 1 }];
  }

  page.cleanup();
  return {
    id: `${fileIndex}-${pageIndex}`,
    file: fileIndex,
    page: pageIndex,
    order,
    view,
    labelRect,
    detected: invoiceTop !== null,
    sku: rows[0]?.sku ?? null,
    courier: findCourier(labelText, cfg) ?? findCourier(allText, cfg),
    orderId: findOrderId(allText, cfg),
    rows,
  };
}

/** Parses every page of a document. Calls onPage after each page. */
export async function parseDocument(
  doc: PDFDocumentProxy,
  fileIndex: number,
  orderOffset: number,
  cfg: PlatformConfig,
  onPage: () => void,
  signal?: { cancelled: boolean },
): Promise<LabelRecord[]> {
  const out: LabelRecord[] = [];
  for (let p = 0; p < doc.numPages; p++) {
    if (signal?.cancelled) break;
    out.push(await parsePage(doc, p, fileIndex, orderOffset + p, cfg));
    onPage();
  }
  return out;
}
