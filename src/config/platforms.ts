/**
 * PLATFORM / CROP CONFIG — one entry per marketplace.
 *
 * To clone the tool for another marketplace, copy the `meesho` entry, change the
 * markers, table headers and crop ratios, then point a route at it with
 * <CropperPage platformId="..." />.
 *
 * All crop ratios are fractions of the page size, measured from the TOP-LEFT corner.
 */

export type PlatformId = 'meesho' | 'flipkart' | 'amazon';

export interface CourierRule {
  name: string;
  match: RegExp;
}

export interface PlatformConfig {
  id: PlatformId;
  /** Marketplace name used in copy, e.g. "Meesho". */
  name: string;
  /** Path of the tool page. */
  route: string;
  /** Output file prefix: <prefix>-YYYY-MM-DD-HHmm.pdf */
  filePrefix: string;
  /** Shows a "beta" notice when the crop has not been calibrated on real PDFs yet. */
  beta?: boolean;

  crop: {
    /** Label box edges (fractions from the top-left). */
    top: number;
    left: number;
    right: number;
    /** Label bottom edge used when no invoice marker text is found on the page. */
    fallbackBottom: number;
    /** Space (in PDF points) kept above the invoice marker text when it is found. */
    markerGapPt: number;
    /** Rotate a label 90° when that makes it print larger on the output page. */
    autoRotate: boolean;
  };

  /** Text that marks the start of the invoice section (the label ends just above it). */
  invoiceMarkers: RegExp[];

  /** Product table header cells. Values are read from the rows below them. */
  table: {
    sku: RegExp;
    size: RegExp;
    qty: RegExp;
    /** How far below the header (in points) to look for rows. */
    depthPt: number;
  };

  /** Fallback: "SKU: ABC-123" written inline. Group 1 = the SKU. */
  skuInline: RegExp;
  /** Order ID patterns, tried in order. Group 1 = the ID. */
  orderId: RegExp[];
  couriers: CourierRule[];
}

const indianCouriers: CourierRule[] = [
  { name: 'Delhivery', match: /delhivery/i },
  { name: 'Valmo', match: /valmo/i },
  { name: 'Xpressbees', match: /xpress\s*bees/i },
  { name: 'Ekart', match: /e-?kart/i },
  { name: 'Shadowfax', match: /shadow\s*fax/i },
  { name: 'Ecom Express', match: /ecom\s*express/i },
  { name: 'DTDC', match: /\bdtdc\b/i },
  { name: 'Blue Dart', match: /blue\s*dart/i },
  { name: 'Amazon Shipping', match: /amazon\s*(shipping|transportation)/i },
  { name: 'India Post', match: /india\s*post|speed\s*post/i },
  { name: 'Shree Maruti', match: /shree\s*maruti/i },
  { name: 'Smartr', match: /smartr/i },
  { name: 'Loadshare', match: /load\s*share/i },
];

export const platforms: Record<PlatformId, PlatformConfig> = {
  meesho: {
    id: 'meesho',
    name: 'Meesho',
    route: '/cropper/meesho/',
    filePrefix: 'meesho-labels',
    crop: {
      top: 0.015,
      left: 0.02,
      right: 0.98,
      fallbackBottom: 0.47,
      markerGapPt: 6,
      autoRotate: true,
    },
    invoiceMarkers: [/tax\s*invoice/i, /bill\s*of\s*supply/i],
    table: {
      sku: /^sku$/i,
      size: /^size$/i,
      qty: /^(qty|quantity)\.?$/i,
      depthPt: 140,
    },
    skuInline: /\bSKU\s*(?:ID)?\s*[:\-]\s*([A-Za-z0-9][\w\-./]*)/i,
    orderId: [/\b(\d{12,22}_\d{1,3})\b/, /order\s*(?:no|id|number)\.?\s*[:\-]?\s*([A-Za-z0-9_\-]{6,})/i],
    couriers: indianCouriers,
  },

  // Placeholders: same engine, crop not yet calibrated on real Flipkart/Amazon PDFs.
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    route: '/cropper/flipkart/',
    filePrefix: 'flipkart-labels',
    beta: true,
    crop: { top: 0.02, left: 0.18, right: 0.82, fallbackBottom: 0.5, markerGapPt: 6, autoRotate: true },
    invoiceMarkers: [/tax\s*invoice/i],
    table: { sku: /^(sku|sku\s*id)$/i, size: /^size$/i, qty: /^(qty|quantity)$/i, depthPt: 140 },
    skuInline: /\bSKU\s*(?:ID)?\s*[:\-|]\s*([A-Za-z0-9][\w\-./]*)/i,
    orderId: [/\b(OD\d{15,20})\b/],
    couriers: indianCouriers,
  },

  amazon: {
    id: 'amazon',
    name: 'Amazon',
    route: '/cropper/amazon/',
    filePrefix: 'amazon-labels',
    beta: true,
    crop: { top: 0.02, left: 0.03, right: 0.97, fallbackBottom: 0.5, markerGapPt: 6, autoRotate: true },
    invoiceMarkers: [/tax\s*invoice/i, /bill\s*of\s*supply/i],
    table: { sku: /^sku$/i, size: /^size$/i, qty: /^(qty|quantity)$/i, depthPt: 140 },
    skuInline: /\bSKU\s*[:\-]\s*([A-Za-z0-9][\w\-./]*)/i,
    orderId: [/\b(\d{3}-\d{7}-\d{7})\b/],
    couriers: indianCouriers,
  },
};

/** Millimetres to PDF points. */
const mm = (v: number) => (v * 72) / 25.4;

export interface GridLayout {
  w: number;
  h: number;
  cols: number;
  rows: number;
  /** Left/right page margin and top/bottom page margin. */
  marginX: number;
  marginY: number;
  /** Space between columns and between rows. */
  gapX: number;
  gapY: number;
  /** Blank space kept inside each cell around the label. */
  cellPadding: number;
  /** Draw light dashed cut lines between cells. */
  cutLines: boolean;
}

/** Output page sizes in PDF points (72 pt = 1 inch). */
export const outputSizes = {
  thermal: { w: 288, h: 432, margin: 6 }, // 4 x 6 in
  grids: {
    // 4 labels per A4 sheet, 2 x 2.
    a4: { w: 595.28, h: 841.89, cols: 2, rows: 2, marginX: 18, marginY: 18, gapX: 0, gapY: 0, cellPadding: 8, cutLines: true },
    // 10 labels per A4 sheet, 2 columns x 5 rows. Matches the common A4 sticker sheet with
    // 99.1 x 57 mm labels: 4.67 mm side margins, 2.5 mm between columns, 6 mm top/bottom.
    // If your sheets differ, measure them and change these numbers.
    a4x10: {
      w: 595.28,
      h: 841.89,
      cols: 2,
      rows: 5,
      marginX: mm(4.67),
      marginY: mm(6),
      gapX: mm(2.5),
      gapY: 0,
      cellPadding: mm(1.5),
      cutLines: true,
    },
  } satisfies Record<string, GridLayout>,
};
