import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'node:module';

// The worker facade must never pull real pdfjs into the unit environment — it
// references DOMMatrix and other browser globals at import time. Mock the adapter
// seam (the one place react-pdf is imported) with a minimal pdfjs stub. Real
// pdfjs is exercised only in the Stage C e2e specs.
vi.mock('react-pdf', () => ({
  pdfjs: { GlobalWorkerOptions: { workerSrc: '' } },
}));

import { pdfjs } from '@dopamindlabs/writer-pdf/adapter';
import { ensurePdfWorker, PINNED_PDFJS_VERSION } from '@dopamindlabs/writer-pdf/worker';

beforeEach(() => {
  pdfjs.GlobalWorkerOptions.workerSrc = 'pdf.worker.mjs';
});

describe('pdfWorker', () => {
  it('resolves the same pinned PDF.js build for React-PDF and the worker', () => {
    const req = createRequire(import.meta.url);
    const reader = createRequire(req.resolve('react-pdf'));
    const manifest = 'pdfjs-dist/package.json';
    expect(reader.resolve(manifest)).toBe(req.resolve(manifest));
    expect(req(manifest)).toMatchObject({ version: PINNED_PDFJS_VERSION });
  });

  it('uses the bundled worker even when the adapter sets a different default', () => {
    pdfjs.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.mjs';
    ensurePdfWorker();
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toMatch(/\/pdf\.worker\.min\.mjs$/);
  });

  it('ensurePdfWorker sets a same-origin module worker url once', () => {
    ensurePdfWorker();
    const first = pdfjs.GlobalWorkerOptions.workerSrc;
    expect(first).toMatch(/pdf\.worker\.min\.mjs$/);
    ensurePdfWorker();
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toBe(first);
  });
});
