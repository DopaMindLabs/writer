import { describe, expect, it, vi } from 'vitest';
import { createNotebookSdk } from 'writer-notebook/core';
import { db } from '@/core/database/db';
import { LoremDB } from '@/core/database/LoremDB';
import { buildSpaceArchiveFor } from '@/features/backups/services/archive/buildSpaceArchive';
import { parseSpaceArchive } from '@/features/backups/services/archive/parseSpaceArchive';
import { sampleSpace, seedBasicSpace } from '@/shared/testing/fixtures/fixtures';
import { createWriterNotebookStore } from './writerNotebookStore';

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
