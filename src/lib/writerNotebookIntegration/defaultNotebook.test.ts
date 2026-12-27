import { db } from '@/db/db';
import { LoremDB } from '@/db/LoremDB';
import { sampleSpace } from '@/test/fixtures';
import { createWriterNotebookSdk } from './createWriterNotebookSdk';
import { openFirstNotebook } from './defaultNotebook';

it('opens one notebook across concurrent tabs and reuses an existing title', async () => {
  await db.spaces.put(sampleSpace);
  const peer = new LoremDB(db.name);
  await peer.open();
  try {
    const [a, b] = await Promise.all([openFirstNotebook('s1'), openFirstNotebook('s1', peer)]);
    expect(a.id).toBe(b.id);
    await createWriterNotebookSdk('s1').renameNotebook(a.id, 'Journal');
    expect((await openFirstNotebook('s1')).title).toBe('Journal');
    expect(await db.writerNotebooks.count()).toBe(1);
  } finally { peer.close(); }
});

it('does not create a notebook for an unavailable space', async () => {
  await expect(openFirstNotebook('missing')).rejects.toThrow();
  expect(await db.writerNotebooks.count()).toBe(0);
});

it('only replaces the last notebook in its own space and leaves its old pages deleted', async () => {
  await db.spaces.put(sampleSpace);
  const sdk = createWriterNotebookSdk('s1');
  const other = await createWriterNotebookSdk('s2').createNotebook('Other');
  const a = await sdk.createNotebook('First');
  const b = await sdk.createNotebook('Second');
  await sdk.addPaperPage(b.id);
  await sdk.deleteNotebook(a.id);
  expect(await sdk.listNotebooks()).toEqual([b]);
  await sdk.deleteNotebook(b.id);
  const books = await sdk.listNotebooks();
  expect(books).toHaveLength(1);
  expect(books[0].title).toBe('Notebook');
  expect(books[0].id).not.toBe(b.id);
  expect(await db.writerNotebookPages.count()).toBe(0);
  expect(await db.writerNotebooks.get(other.id)).toMatchObject(other);
});

it('rolls back deletion if its replacement cannot be saved', async () => {
  await db.spaces.put(sampleSpace);
  const sdk = createWriterNotebookSdk('s1');
  const book = await sdk.createNotebook('Keep me');
  const page = await sdk.addPaperPage(book.id);
  vi.spyOn(db.writerNotebooks, 'add').mockRejectedValueOnce(new Error('Quota'));
  await expect(sdk.deleteNotebook(book.id)).rejects.toThrow('Quota');
  expect(await sdk.listNotebooks()).toEqual([book]);
  expect(await sdk.listPages(book.id)).toEqual([page]);
});
