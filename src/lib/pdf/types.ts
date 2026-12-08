/** Rectangle in PDF user space (origin bottom-left, points). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Rectangle as fractions of the page, origin TOP-LEFT (used by the manual crop box). */
export interface RatioRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ProductRow {
  sku: string;
  size: string;
  qty: number;
}

export interface LabelRecord {
  /** Unique id: `${file}-${page}` */
  id: string;
  /** Index of the source file. */
  file: number;
  /** 0-based page index in the source file. */
  page: number;
  /** Original position across all files (for "Original order"). */
  order: number;
  /** Page box in user space (pdf.js `page.view`). */
  view: Rect;
  /** Auto-detected label box. */
  labelRect: Rect;
  /** True when the invoice marker text was found; false when the fallback ratio was used. */
  detected: boolean;
  sku: string | null;
  courier: string | null;
  orderId: string | null;
  rows: ProductRow[];
}

export type InvoiceMode = 'without' | 'with';
export type WithInvoiceMode = 'separate' | 'full';
export type OutputLayout = 'thermal' | 'a4' | 'a4x10';
export type SortMode = 'original' | 'sku' | 'courier';

export interface BuildItem {
  file: number;
  page: number;
  rect: Rect;
  kind: 'label' | 'invoice' | 'full';
}

export interface BuildRequest {
  files: File[];
  items: BuildItem[];
  layout: OutputLayout;
  autoRotate: boolean;
  title: string;
}

export type BuildMessage =
  | { type: 'progress'; done: number; total: number }
  | { type: 'done'; bytes: Uint8Array }
  | { type: 'error'; message: string };

export type ErrorCode = 'notPdf' | 'encrypted' | 'empty' | 'corrupt' | 'buildFailed';

export class LabelError extends Error {
  constructor(
    public code: ErrorCode,
    public fileName?: string,
  ) {
    super(code);
  }
}
