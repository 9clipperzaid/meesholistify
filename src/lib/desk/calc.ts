/** Pure calculations for the dashboard tools. No React, easy to test. */

export interface PriceInputs {
  cost: number;
  pack: number;
  ship: number;
  /** Commission % of the selling price. */
  comm: number;
  /** GST rate % on the product. */
  gst: number;
  /** TCS % and TDS %, charged on the value before GST. */
  tcs: number;
  tds: number;
  /** Expected returns / RTO as % of orders. */
  ret: number;
  /** Loss per return in ₹. */
  retLoss: number;
  /** Profit wanted per order in ₹. */
  profit: number;
}

export interface GstInputs {
  /** Sales value including GST. */
  sales: number;
  rate: number;
  /** Purchases including GST (with valid GST invoices). */
  purch: number;
  prate: number;
}

export interface PnlRow {
  /** Month as YYYY-MM. */
  m: string;
  /** Orders. */
  o: number;
  /** Settlement received. */
  s: number;
  /** Product cost. */
  c: number;
  /** Packing. */
  p: number;
  /** Ads. */
  a: number;
  /** Returns loss. */
  r: number;
}

export type PriceRowKey = 'sell' | 'gstIn' | 'comm' | 'tcstds' | 'cost' | 'pack' | 'ship' | 'ret' | 'profit';

export interface PriceResult {
  ok: boolean;
  price: number;
  breakEven: number;
  marginPct: number;
  rows: [PriceRowKey, number][];
}

/**
 * Selling price P such that, after GST, commission, TCS/TDS, costs and expected
 * returns, the seller keeps `profit` per order.
 */
export function priceFor(c: PriceInputs): PriceResult {
  const g = c.gst / 100;
  const fixed = c.cost + c.pack + c.ship + (c.ret / 100) * c.retLoss;
  const k = 1 - g / (1 + g) - c.comm / 100 - (c.tcs + c.tds) / 100 / (1 + g);
  const ok = k > 0;
  const P = ok ? (fixed + c.profit) / k : 0;
  const taxable = P / (1 + g);
  return {
    ok,
    price: P,
    breakEven: ok ? fixed / k : 0,
    marginPct: P ? (c.profit / P) * 100 : 0,
    rows: [
      ['sell', P],
      ['gstIn', -(P - taxable)],
      ['comm', (-P * c.comm) / 100],
      ['tcstds', (-taxable * (c.tcs + c.tds)) / 100],
      ['cost', -c.cost],
      ['pack', -c.pack],
      ['ship', -c.ship],
      ['ret', (-c.ret / 100) * c.retLoss],
      ['profit', c.profit],
    ],
  };
}

export function gstFor(g: GstInputs) {
  const out = (g.sales * g.rate) / (100 + g.rate);
  const itc = (g.purch * g.prate) / (100 + g.prate);
  const pay = Math.max(out - itc, 0);
  return { out, itc, carry: out < itc ? itc - out : 0, pay };
}

export const netOf = (r: PnlRow) => r.s - r.c - r.p - r.a - r.r;

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export function monthName(m: string, locale = 'en-IN') {
  const [y, mo] = m.split('-');
  return new Date(+y, +mo - 1, 1).toLocaleDateString(locale, { month: 'short', year: '2-digit' });
}

export const sortMonths = (rows: PnlRow[]) => [...rows].sort((a, b) => (a.m < b.m ? -1 : 1));
