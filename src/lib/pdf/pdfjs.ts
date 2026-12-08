'use client';

/**
 * Lazy pdf.js loader. pdf.js is only downloaded when the user adds a file,
 * which keeps the first page load small. Parsing runs inside pdf.js's own
 * Web Worker (served from /public/pdf.worker.min.mjs).
 */
type PdfJs = typeof import('pdfjs-dist');

let loader: Promise<PdfJs> | null = null;

export function loadPdfjs(): Promise<PdfJs> {
  if (!loader) {
    loader = import('pdfjs-dist/legacy/build/pdf.mjs').then((mod) => {
      const lib = mod as unknown as PdfJs;
      lib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      return lib;
    });
  }
  return loader;
}

export type PDFDocumentProxy = import('pdfjs-dist').PDFDocumentProxy;
export type PDFPageProxy = import('pdfjs-dist').PDFPageProxy;
