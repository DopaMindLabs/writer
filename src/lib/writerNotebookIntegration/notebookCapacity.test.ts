import { describe, expect, it, vi } from 'vitest';
import { createNotebookSdk } from 'writer-notebook/core';
import { db } from '@/db/db';
import { LoremDB } from '@/db/LoremDB';
import { buildSpaceArchiveFor } from '@/lib/format/buildSpaceArchive';
import { parseSpaceArchive } from '@/lib/format/parseSpaceArchive';
import { sampleSpace, seedBasicSpace } from '@/test/fixtures';
import { createWriterNotebookStore } from './writerNotebookStore';
import { loadInk, saveInk } from './inkStore';

// Exercise the real page limit without allocating a quarter of a GiB for the byte race.
vi.mock('./writerNotebookLimits', async () => {
  const { DEFAULT_NOTEBOOK_LIMITS } = await import('writer-notebook/core');
  return { WRITER_NOTEBOOK_LIMITS: { ...DEFAULT_NOTEBOOK_LIMITS, maxAggregateAssetBytes: 1000 } };
});

const sdkFor = (database: LoremDB) => createNotebookSdk({
  store: createWriterNotebookStore(sampleSpace.id, database),
  ids: { next: () => crypto.randomUUID() },
  clock: { now: () => Date.now() },
});

describe('concurrent notebook imports', () => {
  it('counts photos added or removed in another tab before saving ink', async () => {
    await seedBasicSpace();
    const sibling = new LoremDB(db.name);
    try {
      const owner = sdkFor(db);
      const other = sdkFor(sibling);
      const book = await owner.createNotebook('Notes');
      const paper = await owner.addPaperPage(book.id);
      const page = await db.writerNotebookPages.get(paper.id);
      if (page?.kind !== 'ink') throw new Error('Missing paper page');
      await loadInk(page, db);
      const mime = 'image/png';
      const image = { mime, blob: new Blob([new Uint8Array(490)], { type: mime }) };
      const photo = await other.addPage({ notebookId: book.id, source: image, thumbnail: image, width: 3, height: 3 });
      const stroke = {
        id: 'dot', order: 0, brush: 'pen' as const, style: { color: '#111111', width: 3, opacity: 1 },
        points: [{ x: 1, y: 1 }],
      };
      const changes = { put: [stroke], remove: [] };
      await expect(saveInk(page, changes, db)).rejects.toThrow('Notebook storage limit reached');
      expect((await loadInk(page, db)).strokes).toHaveLength(0);
      await other.deletePage(photo.id);
      await saveInk(page, changes, db);
      expect((await loadInk(page, db)).strokes).toHaveLength(1);
    } finally { sibling.close(); }
  });

  it.each([
    { boundary: 'page', existing: 99, bytes: 1 },
    { boundary: 'aggregate asset byte', existing: 1, bytes: 250 },
  ])('admits only one final page at the $boundary limit', async ({ boundary, existing, bytes }) => {
    await seedBasicSpace();
    const sibling = new LoremDB(db.name);
    await sibling.open();
    try {
      const first = sdkFor(db);
      const second = sdkFor(sibling);
      const notebook = await first.createNotebook('Photos');
      const mime = 'image/png';
      const asset = { mime, blob: new Blob([new Uint8Array(bytes)], { type: mime }) };
      const input = { notebookId: notebook.id, source: asset, thumbnail: asset, width: 10, height: 20 };
      for (let i = 0; i < existing; i++) await first.addPage(input);

      const results = await Promise.allSettled([first.addPage(input), second.addPage(input)]);
      expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
      const failure = results.find((result) => result.status === 'rejected');
      expect(failure?.reason).toEqual(new RangeError('Notebook ' + boundary + ' limit reached'));
      const { blob } = await buildSpaceArchiveFor(sampleSpace.id);
      const archive = await parseSpaceArchive(blob);
      expect(archive.writerNotebookPages).toHaveLength(existing + 1);
      expect(archive.writerNotebookAssets).toHaveLength((existing + 1) * 2);
    } finally {
      sibling.close();
    }
  });
});
