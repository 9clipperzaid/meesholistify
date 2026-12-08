/**
 * Smoke test for the PDF engine (parse, sort, picklist, build) in Node.
 * Usage:
 *   node scripts/make-sample.mjs sample.pdf 7
 *   npx tsx --tsconfig tsconfig.json scripts/engine-test.mts sample.pdf out-dir
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const samplePath = resolve(process.argv[2] ?? 'sample-labels.pdf');
const outDir = resolve(process.argv[3] ?? 'test-output');
mkdirSync(outDir, { recursive: true });

const { loadPdfjs } = await import('../src/lib/pdf/pdfjs');
const pdfjs = await loadPdfjs();
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(resolve('node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs')).href;

const { openPdf, parseDocument } = await import('../src/lib/pdf/parse');
const { sortRecords, countBy } = await import('../src/lib/pdf/sort');
const { planItems } = await import('../src/lib/pdf/build');
const { platforms } = await import('../src/config/platforms');
const { buildPicklist, picklistCsv } = await import('../src/lib/picklist');

const file = new File([readFileSync(samplePath)], 'sample.pdf', { type: 'application/pdf' });
const doc = await openPdf(file);
const recs = await parseDocument(doc, 0, 0, platforms.meesho, () => {});
for (const r of recs) {
  console.log(r.page, r.detected ? 'text' : 'fallback', r.sku, r.courier, r.orderId, JSON.stringify(r.rows), `labelY=${r.labelRect.y.toFixed(1)} h=${r.labelRect.h.toFixed(1)}`);
}
const sorted = sortRecords(recs, 'courier');
console.log('courier sort:', sorted.map((r) => `${r.courier}/${r.sku}`).join(' | '));
console.log('per courier:', JSON.stringify(countBy(recs, 'courier')));
console.log(picklistCsv(buildPicklist(recs, 'Unknown')));

// Error cases
for (const [name, body] of [
  ['notes.txt', 'hello'],
  ['empty.pdf', ''],
  ['bad.pdf', '%PDF-1.4 garbage'],
] as const) {
  try {
    await openPdf(new File([body], name));
    console.log('NO ERROR for', name);
  } catch (e) {
    console.log('error', name, (e as { code?: string }).code);
  }
}

// Build worker, called directly with a fake `self`.
const msgs: { type: string; bytes?: Uint8Array }[] = [];
const fakeSelf: { postMessage: (m: never) => void; onmessage?: (e: unknown) => Promise<void> } = {
  postMessage: (m) => msgs.push(m),
};
(globalThis as unknown as { self: unknown }).self = fakeSelf;
await import('../src/workers/build.worker');

const combos = [
  ['thermal', 'without', 'separate'],
  ['a4', 'without', 'separate'],
  ['a4', 'with', 'full'],
  ['thermal', 'with', 'separate'],
] as const;
for (const [layout, inv, withMode] of combos) {
  msgs.length = 0;
  const items = planItems(sorted, inv, withMode, null);
  await fakeSelf.onmessage!({ data: { files: [file], items, layout, autoRotate: true, title: 'test' } });
  const done = msgs.find((m) => m.type === 'done');
  if (!done?.bytes) {
    console.log('BUILD FAILED', JSON.stringify(msgs));
    continue;
  }
  writeFileSync(`${outDir}/out-${layout}-${inv}-${withMode}.pdf`, done.bytes);
  const o = await pdfjs.getDocument({ data: new Uint8Array(done.bytes) }).promise;
  const p1 = await o.getPage(1);
  console.log(`${layout}/${inv}/${withMode}: ${items.length} items -> ${o.numPages} pages, page size ${p1.view.slice(2).map((v) => v.toFixed(0)).join('x')}, ${done.bytes.length} bytes`);
}
