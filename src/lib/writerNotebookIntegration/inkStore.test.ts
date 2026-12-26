import { createWriterNotebookSdk } from './createWriterNotebookSdk';
import { loadInk, saveInk } from './inkStore';
import { inkColour } from './inkPalette';
import { LoremDB } from '@/db/LoremDB';
import { createEncryptionMiddleware } from '@/lib/cloud/crypto/middleware';
import { deriveKeyRing, generateRootSecret } from '@/lib/cloud/crypto/keys';
import { importInk } from './inkDocument';
import { createDocument, type Stroke } from '@dopamindlabs/writer-paper/core';

const stroke: Stroke = {
  id: 'dot', order: 0, brush: 'pen', style: { color: inkColour('pen-2'), width: 3, opacity: 1 },
  points: [{ x: -7, y: 1, pressure: 0.3 }],
};

it('round trips ink as tokenised assets and guards deletion and ownership', async () => {
  const db = new LoremDB('ink-store-test');
  try {
    const sdk = createWriterNotebookSdk('space', db);
    const book = await sdk.createNotebook('Lecture notes');
    const page = { ...await sdk.addPaperPage(book.id), spaceId: 'space' };
    const stored = await db.writerNotebookPages.get(page.id);
    if (stored?.kind !== 'ink') throw new Error('Expected ink');
    const edit = { put: [stroke], remove: [] };
    await saveInk(stored, { ...edit, guide: 'ruled' }, db);
    expect((await loadInk(stored, db))).toEqual({ version: 1, guide: 'ruled', strokes: [stroke] });
    const asset = (await db.writerNotebookAssets.toArray())[0];
    expect(await asset.blob.text()).toContain('"pen-2"');
    await saveInk(stored, { put: [{ ...stroke, id: 'second' }], remove: [] }, db);
    expect((await db.writerNotebookAssets.get(asset.id))?.mutationId).toBe(asset.mutationId);
    const updated = { ...stroke, style: { ...stroke.style, color: '#135799' } };
    await saveInk(stored, { put: [updated], remove: ['missing'] }, db);
    expect((await db.writerNotebookAssets.get(asset.id))?.mutationId).not.toBe(asset.mutationId);
    expect((await loadInk(stored, db)).strokes).toContainEqual(updated);
    await expect(saveInk({ ...stored, spaceId: 'foreign' }, edit, db)).rejects.toThrow();
    await saveInk(stored, { remove: ['dot', 'second'], put: [] }, db);
    expect(await loadInk(stored, db)).toEqual(createDocument('ruled'));
    await saveInk(stored, edit, db);
    await sdk.deletePage(page.id);
    await expect(saveInk(stored, edit, db)).rejects.toThrow();
    expect(await db.writerNotebookAssets.count()).toBe(0);
  } finally { await db.delete(); }
});

it('keeps one erasable stroke after two offline devices erase and restore it', async () => {
  const first = new LoremDB('ink-first');
  const second = new LoremDB('ink-second');
  try {
    const sdk = createWriterNotebookSdk('space', first);
    const book = await sdk.createNotebook('Notes');
    const page = await sdk.addPaperPage(book.id);
    const stored = await first.writerNotebookPages.get(page.id);
    if (stored?.kind !== 'ink') throw new Error('Expected ink');
    const draw = { put: [stroke], remove: [] };
    const erase = { put: [], remove: [stroke.id] };
    await saveInk(stored, draw, first);
    const [original] = await first.writerNotebookAssets.toArray();
    await second.writerNotebooks.bulkAdd(await first.writerNotebooks.toArray());
    await second.writerNotebookPages.add(stored);
    await second.writerNotebookAssets.add(original);
    for (const device of [first, second]) {
      await saveInk(stored, erase, device);
      await saveInk(stored, draw, device);
    }
    const [local] = await first.writerNotebookAssets.toArray();
    const [remote] = await second.writerNotebookAssets.toArray();
    expect(local.mutationId).not.toBe(original.mutationId);
    expect(local.mutationId).not.toBe(remote.mutationId);
    await first.writerNotebookAssets.put(remote);
    await saveInk(stored, erase, first);
    expect((await loadInk(stored, first)).strokes).toEqual([]);
    expect(local.id).toBe(original.id);
    expect(remote.id).toBe(original.id);
  } finally {
    await Promise.all([first.delete(), second.delete()]);
  }
});

it('does not decrypt photos again when saving or reloading a stroke on an open page', async () => {
  const db = new LoremDB('ink-asset-reads');
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  const opened: string[] = [];
  db.use(createEncryptionMiddleware({
    hasAnyKey: () => true,
    keyFor: ({ operation, table, primaryKey }) => {
      if (operation === 'read' && table === 'writerNotebookAssets') opened.push(primaryKey);
      return ring;
    },
  }));
  try {
    const sdk = createWriterNotebookSdk('space', db);
    const book = await sdk.createNotebook('Photos');
    const image = { mime: 'image/png', blob: new Blob(['image'], { type: 'image/png' }) };
    const photo = await sdk.addPage({ notebookId: book.id, source: image, thumbnail: image, width: 3, height: 3 });
    const page = await sdk.addPaperPage(book.id);
    const stored = await db.writerNotebookPages.get(page.id);
    if (stored?.kind !== 'ink') throw new Error('Expected ink');
    await loadInk(stored, db);
    opened.length = 0;
    await saveInk(stored, { put: [stroke], remove: [] }, db);
    expect((await loadInk(stored, db)).strokes).toEqual([stroke]);
    expect(opened).not.toContain(photo.sourceAssetId);
    expect(opened).not.toContain(photo.thumbnailAssetId);
  } finally {
    await db.delete();
  }
});

it('rejects invalid drawing imports before replacement', async () => {
  await expect(importInk(new Blob(['{}']))).rejects.toThrow();
  const data = { version: 1, guide: 'grid', strokes: [stroke, stroke] };
  await expect(importInk(new Blob([JSON.stringify(data)]))).rejects.toThrow();
});
