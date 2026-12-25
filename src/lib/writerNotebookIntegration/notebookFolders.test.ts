import { db } from '@/db/db';
import { createWriterNotebookSdk } from './createWriterNotebookSdk';
import { changeNotebookFolders } from './notebookFolders';

const sdk = createWriterNotebookSdk('s1');
const setup = async () => {
  const { id } = await sdk.createNotebook('Lectures');
  const change = changeNotebookFolders('s1', id);
  await change({ kind: 'create', id: 'a', title: ' Logic ' });
  return { id, change };
};

it('orders and renames folders without changing pages or losing concurrent edits', async () => {
  const { id, change } = await setup();
  await Promise.all([change({ kind: 'create', id: 'b', title: 'Probability' }), sdk.renameNotebook(id, 'Notes')]);
  await change({ kind: 'move', id: 'b', step: -1 });
  await change({ kind: 'rename', id: 'b', title: ' Bayes nets ' });
  expect(await sdk.listNotebooks()).toMatchObject([{ title: 'Notes', folders: [
    { id: 'b', title: 'Bayes nets' }, { id: 'a', title: 'Logic' },
  ] }]);
  await change({ kind: 'move', id: 'b', step: 1 });
  await expect(change({ kind: 'move', id: 'b', step: 1 })).rejects.toThrow();
  expect((await sdk.listNotebooks())[0].folders?.[0].id).toBe('a');
});

it('moves a batch to a new folder, files both kinds of page and only removes the folder on delete', async () => {
  const { id, change } = await setup();
  const first = await sdk.addPaperPage(id, 'a');
  const image = { blob: new Blob(['image'], { type: 'image/png' }), mime: 'image/png' };
  const second = await sdk.addPage({ notebookId: id, folderId: 'a', source: image, thumbnail: image, width: 5, height: 5 });
  expect((await sdk.listPages(id)).map((p) => p.folderId)).toEqual(['a', 'a']);
  await change({ kind: 'create', id: 'b', title: 'Bayes', pages: [first.id, second.id] });
  expect((await sdk.listPages(id)).map((p) => p.folderId)).toEqual(['b', 'b']);
  await change({ kind: 'file', id: null, pages: [first.id] });
  expect((await sdk.listPages(id)).map((p) => p.folderId)).toEqual([undefined, 'b']);
  await change({ kind: 'file', id: 'b', pages: [first.id] });
  const assets = await db.writerNotebookAssets.toArray();
  await change({ kind: 'delete', id: 'b' });
  expect((await sdk.listPages(id)).map((p) => p.folderId)).toEqual([undefined, undefined]);
  expect(await db.writerNotebookAssets.toArray()).toEqual(assets);
  expect((await sdk.listNotebooks())[0].folders).toEqual([{ id: 'a', title: 'Logic' }]);
});

it('rejects invalid names and cross-notebook moves atomically, including a stale destination', async () => {
  const { id, change } = await setup();
  const page = await sdk.addPaperPage(id);
  const other = await sdk.createNotebook('Other');
  const foreign = await sdk.addPaperPage(other.id);
  await expect(change({ kind: 'file', id: 'a', pages: [page.id, foreign.id] })).rejects.toThrow();
  await expect(change({ kind: 'create', id: 'b', title: 'Bad', pages: [foreign.id] })).rejects.toThrow();
  await expect(change({ kind: 'create', id: 'a', title: 'Bad' })).rejects.toThrow();
  await expect(change({ kind: 'rename', id: 'a', title: ' ' })).rejects.toThrow();
  await expect(change({ kind: 'rename', id: 'a', title: 'x'.repeat(201) })).rejects.toThrow();
  await expect(change({ kind: 'delete', id: 'missing' })).rejects.toThrow();
  await expect(change({ kind: 'file', id: 'missing', pages: [page.id] })).rejects.toThrow();
  await expect(sdk.addPaperPage(id, 'missing')).rejects.toThrow();
  await expect(changeNotebookFolders('s2', id)({ kind: 'delete', id: 'a' })).rejects.toThrow();
  expect((await sdk.listPages(id))[0].folderId).toBeUndefined();
  expect((await db.writerNotebooks.get(id))?.folders).toEqual([{ id: 'a', title: 'Logic' }]);
});
