import type { LabelRecord, SortMode } from './types';

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Compares two possibly-missing values; missing ("Unknown") always goes last. */
function cmp(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return collator.compare(a, b);
}

/**
 * original: file order, then page order.
 * sku: SKU, then courier, then original order.
 * courier: courier, then SKU, then original order.
 */
export function sortRecords(records: LabelRecord[], mode: SortMode): LabelRecord[] {
  const list = [...records];
  if (mode === 'original') return list.sort((a, b) => a.order - b.order);
  return list.sort((a, b) => {
    const primary = mode === 'sku' ? cmp(a.sku, b.sku) : cmp(a.courier, b.courier);
    if (primary) return primary;
    const secondary = mode === 'sku' ? cmp(a.courier, b.courier) : cmp(a.sku, b.sku);
    return secondary || a.order - b.order;
  });
}

export function countBy(records: LabelRecord[], key: 'sku' | 'courier'): [string | null, number][] {
  const map = new Map<string | null, number>();
  for (const r of records) map.set(r[key], (map.get(r[key]) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => (a[0] === null ? 1 : b[0] === null ? -1 : b[1] - a[1]));
}
