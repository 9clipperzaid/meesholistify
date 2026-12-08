/// <reference lib="webworker" />
/**
 * Builds the output PDF off the main thread with pdf-lib, so the page stays
 * responsive even for 500+ labels.
 */
import { PDFDocument, PDFPage, degrees, grayscale, type PDFEmbeddedPage } from 'pdf-lib';
import { outputSizes, type GridLayout } from '../config/platforms';
import { siteConfig } from '../config/site';
import type { BuildMessage, BuildRequest, Rect } from '../lib/pdf/types';

declare const self: DedicatedWorkerGlobalScope;

function post(msg: BuildMessage, transfer: Transferable[] = []) {
  self.postMessage(msg, transfer);
}

/** Draws an embedded page centred inside a box, scaled to fit, rotated 90° if that fits better. */
function drawFit(page: PDFPage, emb: PDFEmbeddedPage, box: Rect, autoRotate: boolean) {
  const { width: w, height: h } = emb;
  const sStraight = Math.min(box.w / w, box.h / h);
  const sRotated = Math.min(box.w / h, box.h / w);
  if (autoRotate && sRotated > sStraight * 1.05) {
    const s = sRotated;
    // Rotating 90° counter-clockwise about (ax, ay) puts the content in x∈[ax-h*s, ax], y∈[ay, ay+w*s].
    const ax = box.x + (box.w - h * s) / 2 + h * s;
    const ay = box.y + (box.h - w * s) / 2;
    page.drawPage(emb, { x: ax, y: ay, xScale: s, yScale: s, rotate: degrees(90) });
  } else {
    const s = sStraight;
    page.drawPage(emb, {
      x: box.x + (box.w - w * s) / 2,
      y: box.y + (box.h - h * s) / 2,
      xScale: s,
      yScale: s,
    });
  }
}

const cellSize = (g: GridLayout) => ({
  w: (g.w - 2 * g.marginX - (g.cols - 1) * g.gapX) / g.cols,
  h: (g.h - 2 * g.marginY - (g.rows - 1) * g.gapY) / g.rows,
});

/** Bottom-left corner of a grid cell; slot 0 is top-left, filling left to right, then down. */
function cellOrigin(g: GridLayout, slot: number) {
  const c = cellSize(g);
  const col = slot % g.cols;
  const row = g.rows - 1 - Math.floor(slot / g.cols); // PDF y grows upwards
  return { x: g.marginX + col * (c.w + g.gapX), y: g.marginY + row * (c.h + g.gapY), ...c };
}

/**
 * Dashed cut box around each USED cell only. On a half-filled last page the
 * empty part of the sheet stays blank, so the rest of the paper can be reused.
 */
function drawCutLines(page: PDFPage, g: GridLayout, used: number) {
  const opts = { thickness: 0.5, color: grayscale(0.55), dashArray: [5, 4] };
  for (let s = 0; s < used; s++) {
    const { x, y, w, h } = cellOrigin(g, s);
    const corners = [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
    for (let k = 0; k < 4; k++) {
      const [x1, y1] = corners[k];
      const [x2, y2] = corners[(k + 1) % 4];
      page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, ...opts });
    }
  }
}

async function build(req: BuildRequest): Promise<Uint8Array> {
  const sources = await Promise.all(
    req.files.map(async (f) => PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true })),
  );
  const out = await PDFDocument.create();
  out.setTitle(req.title);
  out.setProducer(`${siteConfig.name} (in-browser)`);

  const T = outputSizes.thermal;
  const A: GridLayout = req.layout === 'thermal' ? outputSizes.grids.a4 : outputSizes.grids[req.layout];
  const perPage = A.cols * A.rows;

  let gridPage: PDFPage | null = null;
  let slot = 0;
  const total = req.items.length;

  // Cut lines are drawn when a grid page is finished, once we know how many cells were used.
  const finishGridPage = () => {
    if (gridPage && A.cutLines && slot > 0) drawCutLines(gridPage, A, slot);
    gridPage = null;
  };

  for (let i = 0; i < total; i++) {
    const it = req.items[i];
    const src = sources[it.file].getPage(it.page);
    const r = it.rect;
    const emb = await out.embedPage(src, { left: r.x, bottom: r.y, right: r.x + r.w, top: r.y + r.h });

    if (req.layout === 'thermal') {
      const p = out.addPage([T.w, T.h]);
      drawFit(p, emb, { x: T.margin, y: T.margin, w: T.w - 2 * T.margin, h: T.h - 2 * T.margin }, req.autoRotate);
    } else if (it.kind === 'full') {
      finishGridPage(); // a full page breaks the grid
      const m = 18;
      const p = out.addPage([A.w, A.h]);
      drawFit(p, emb, { x: m, y: m, w: A.w - 2 * m, h: A.h - 2 * m }, false);
    } else {
      if (!gridPage || slot === perPage) {
        finishGridPage();
        gridPage = out.addPage([A.w, A.h]);
        slot = 0;
      }
      const c = cellOrigin(A, slot);
      const pad = A.cellPadding;
      const box = { x: c.x + pad, y: c.y + pad, w: c.w - 2 * pad, h: c.h - 2 * pad };
      drawFit(gridPage, emb, box, req.autoRotate);
      slot++;
    }

    if (i % 10 === 9 || i === total - 1) post({ type: 'progress', done: i + 1, total });
  }
  finishGridPage();

  return out.save();
}

self.onmessage = async (e: MessageEvent<BuildRequest>) => {
  try {
    const bytes = await build(e.data);
    post({ type: 'done', bytes }, [bytes.buffer]);
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
