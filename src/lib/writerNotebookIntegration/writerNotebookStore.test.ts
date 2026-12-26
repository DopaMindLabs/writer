import { afterEach, describe, expect, it } from 'vitest';
import { LoremDB } from '@/db/LoremDB';
import { createNotebookSdk, SAFE_VECTOR_DOCUMENT_MIME } from 'writer-notebook/core';
import { createWriterNotebookStore } from './writerNotebookStore';

const makeSdk = (database: LoremDB, spaceId: string) => {
  let id = 0;
  let now = 100;
  return createNotebookSdk({
    store: createWriterNotebookStore(spaceId, database),
    ids: { next: () => `id-${String(++id)}` },
    clock: { now: () => ++now },
  });
};

const databases: LoremDB[] = [];

const makeDb = (): LoremDB => {
  const database = new LoremDB(`writer-notebook-store-${String(databases.length)}`);
  databases.push(database);
  return database;
};

afterEach(async () => {
  await Promise.all(databases.splice(0).map((database) => database.delete()));
});

describe('Writer notebook store', () => {
  it('stamps portable notebook rows with Writer space and replication metadata', async () => {
    const database = makeDb();
    const sdk = makeSdk(database, 'space-a');

    const notebook = await sdk.createNotebook('Field notes');
    const page = await sdk.addPage({
      notebookId: notebook.id,
      source: { blob: new Blob(['source'], { type: 'image/webp' }), mime: 'image/webp' },
      thumbnail: { blob: new Blob(['thumb'], { type: 'image/webp' }), mime: 'image/webp' },
      width: 800,
      height: 1200,
    });

    expect(await database.writerNotebooks.get(notebook.id)).toMatchObject({
      id: notebook.id,
      spaceId: 'space-a',
      accessScopeId: 'space-a',
    });
    expect(await database.writerNotebookPages.get(page.id)).toMatchObject({
      id: page.id,
      spaceId: 'space-a',
      notebookId: notebook.id,
    });
    expect(await database.writerNotebookAssets.where('notebookId').equals(notebook.id).count()).toBe(2);
  });

  it('never exposes a notebook through a different space-scoped adapter', async () => {
    const database = makeDb();
    const owner = makeSdk(database, 'space-a');
    const foreignStore = createWriterNotebookStore('space-b', database);
    const notebook = await owner.createNotebook('Private field notes');

    await expect(foreignStore.getNotebook(notebook.id)).resolves.toBeUndefined();
    await expect(foreignStore.listPages(notebook.id)).resolves.toEqual([]);
  });

  it('deletes one page bundle and densely renumbers the surviving pages', async () => {
    const database = makeDb();
    const sdk = makeSdk(database, 'space-a');
    const notebook = await sdk.createNotebook('Field notes');
    const addPage = () => sdk.addPage({
      notebookId: notebook.id,
      source: { blob: new Blob(['source'], { type: 'image/webp' }), mime: 'image/webp' },
      thumbnail: { blob: new Blob(['thumb'], { type: 'image/webp' }), mime: 'image/webp' },
      width: 800,
      height: 1200,
    });
    const first = await addPage();
    const second = await addPage();
    const third = await addPage();

    await sdk.deletePage(second.id);

    expect(await database.writerNotebookPages.get(second.id)).toBeUndefined();
    expect(await database.writerNotebookAssets.where('notebookId').equals(notebook.id).count()).toBe(4);
    expect((await sdk.listPages(notebook.id)).map(({ id, order }) => [id, order])).toEqual([
      [first.id, 0],
      [third.id, 1],
    ]);
  });
});

const pageInput = (notebookId: string) => {
  const image = { blob: new Blob(['image'], { type: 'image/png' }), mime: 'image/png' };
  return { notebookId, source: image, thumbnail: image, width: 10, height: 20 };
};

describe('persisted notebook edits', () => {
  it('renames a notebook and persists page order across reopens', async () => {
    const database = makeDb();
    const sdk = makeSdk(database, 's1');
    const book = await sdk.createNotebook('Draft');
    await sdk.renameNotebook(book.id, '  Field notes  ');
    const first = await sdk.addPage(pageInput(book.id));
    const second = await sdk.addPage(pageInput(book.id));
    const third = await sdk.addPage(pageInput(book.id));
    await sdk.movePage(second.id, 0);
    const reopened = makeSdk(database, 's1');
    expect((await reopened.listNotebooks()).map(({ title }) => title)).toEqual(['Field notes']);
    expect((await reopened.listPages(book.id)).map(({ id }) => id)).toEqual([second.id, first.id, third.id]);
  });

  it('replaces a vector in place and deletes only the selected notebook tree', async () => {
    const database = makeDb();
    const sdk = makeSdk(database, 's1');
    const store = createWriterNotebookStore('s1', database);
    const book = await sdk.createNotebook('Sketches');
    const other = await sdk.createNotebook('Keep');
    const page = await sdk.addPage(pageInput(book.id));
    const retained = await sdk.addPage(pageInput(other.id));
    const vectorisation = { engine: 'test', engineVersion: '1', preset: 'sketch', presetVersion: 1 };
    const attach = (content: string) => sdk.attachVector({
      pageId: page.id, vectorisation,
      vector: { mime: SAFE_VECTOR_DOCUMENT_MIME, blob: new Blob([content], { type: SAFE_VECTOR_DOCUMENT_MIME }) },
    });
    const first = await attach('one');
    const next = await attach('replacement');
    expect(next.vectorAssetId).toBe(first.vectorAssetId);
    expect(await store.getPage(page.id)).toMatchObject({ vectorisation });
    expect(await store.getAsset(next.vectorAssetId ?? '')).toMatchObject({ kind: 'vector', size: 11 });
    await sdk.deleteNotebook(book.id);
    expect(await store.getPage(page.id)).toBeUndefined();
    expect(await store.getAsset(next.vectorAssetId ?? '')).toBeUndefined();
    expect(await store.getPage(retained.id)).toEqual(retained);
    await sdk.deletePage(retained.id);
    await sdk.deleteNotebook(other.id);
    expect(await sdk.listNotebooks()).toEqual([]);
  });

  it('rejects invalid writes without adding page or asset rows', async () => {
    const database = makeDb();
    const sdk = makeSdk(database, 's1');
    const book = await sdk.createNotebook('Photos');
    const input = pageInput(book.id);
    await expect(sdk.createNotebook(' ')).rejects.toThrow(RangeError);
    await expect(sdk.renameNotebook('missing', 'New')).rejects.toThrow('Unknown notebook');
    await expect(sdk.rotatePage('missing', 90)).rejects.toThrow('Unknown page');
    await expect(sdk.addPage({ ...input, width: 0 })).rejects.toThrow(RangeError);
    await expect(sdk.addPage({ ...input, source: { ...input.source, mime: 'text/plain' } })).rejects.toThrow(TypeError);
    await expect(sdk.addPage({
      ...input, thumbnail: { ...input.thumbnail, blob: new Blob([], { type: input.thumbnail.mime }) },
    })).rejects.toThrow(RangeError);
    expect(await sdk.listPages(book.id)).toEqual([]);
    expect(await database.writerNotebookAssets.count()).toBe(0);
  });
});

it('rejects mismatched page ownership and oversized assets before mutating stored rows', async () => {
  const database = makeDb();
  const sdk = makeSdk(database, 's1');
  const book = await sdk.createNotebook('Sketches');
  const page = await sdk.addPage(pageInput(book.id));
  const store = createWriterNotebookStore('s1', database);
  const asset = await store.getAsset(page.sourceAssetId);
  if (!asset) throw new Error('Expected the source image');
  const copy = { ...page, id: 'copy' };
  await expect(store.insertPageBundle(copy, [asset])).rejects.toThrow('ownership');
  await expect(store.replacePageOrder([{ ...page, notebookId: 'other' }])).rejects.toThrow('ownership');
  await expect(store.insertPageBundle(copy, [{
    ...asset, id: 'too-large', pageId: copy.id, size: Number.MAX_SAFE_INTEGER,
  }])).rejects.toThrow('byte limit');
  const foreign = createWriterNotebookStore('s2', database);
  await expect(foreign.updateNotebook(book)).rejects.toThrow('Unknown notebook');
  await expect(foreign.deletePageBundle(page.id)).rejects.toThrow('Unknown page');
  await expect(store.getPage(copy.id)).resolves.toBeUndefined();
  await expect(store.getPage(page.id)).resolves.toEqual(page);
});

it('keeps a rotation and vector committed by another tab while moving a page', async () => {
  const database = makeDb();
  const other = makeSdk(database, 's1');
  const book = await other.createNotebook('Sketches');
  const first = await other.addPage(pageInput(book.id));
  const second = await other.addPage(pageInput(book.id));
  const store = createWriterNotebookStore('s1', database);
  let vectorId: string | undefined;
  const moving = createNotebookSdk({
    store: {
      ...store,
      listPages: async (id) => {
        const pages = await store.listPages(id);
        await other.rotatePage(second.id, 90);
        const updated = await other.attachVector({
          pageId: second.id,
          vectorisation: { engine: 'test', engineVersion: '1', preset: 'sketch', presetVersion: 1 },
          vector: { mime: SAFE_VECTOR_DOCUMENT_MIME, blob: new Blob(['ink'], { type: SAFE_VECTOR_DOCUMENT_MIME }) },
        });
        vectorId = updated.vectorAssetId;
        return pages;
      },
    },
    ids: { next: () => crypto.randomUUID() },
    clock: { now: () => 101 },
  });
  await moving.movePage(second.id, 0);
  expect(vectorId).toBeDefined();
  expect(await other.listPages(book.id)).toMatchObject([
    { id: second.id, order: 0, rotation: 90, vectorAssetId: vectorId, updatedAt: 105 },
    { id: first.id, order: 1 },
  ]);
});

it('keeps a committed reorder when rotating or attaching a vector from an older snapshot', async () => {
  const database = makeDb();
  const other = makeSdk(database, 's1');
  const book = await other.createNotebook('Sketches');
  const first = await other.addPage(pageInput(book.id));
  const second = await other.addPage(pageInput(book.id));
  const editing = createNotebookSdk({
    store: { ...createWriterNotebookStore('s1', database), getPage: async () => first },
    ids: { next: () => 'new-vector' },
    clock: { now: () => 110 },
  });
  await other.movePage(second.id, 0);
  await editing.rotatePage(first.id, 90);
  expect(await other.listPages(book.id)).toMatchObject([
    { id: second.id, order: 0 }, { id: first.id, order: 1, rotation: 90 },
  ]);
  await editing.attachVector({
    pageId: first.id,
    vectorisation: { engine: 'test', engineVersion: '1', preset: 'sketch', presetVersion: 1 },
    vector: { mime: SAFE_VECTOR_DOCUMENT_MIME, blob: new Blob(['ink'], { type: SAFE_VECTOR_DOCUMENT_MIME }) },
  });
  expect(await other.listPages(book.id)).toMatchObject([
    { id: second.id, order: 0 }, { id: first.id, order: 1, rotation: 90, vectorAssetId: 'new-vector' },
  ]);
});

it('appends real ink pages alongside photos and rejects photo operations on ink', async () => {
  const database = makeDb();
  const sdk = makeSdk(database, 'speaker');
  const book = await sdk.createNotebook('Notes');
  const page = await sdk.addPaperPage(book.id);
  expect(page).toMatchObject({ kind: 'ink', guide: 'off', order: 0 });
  expect(page).not.toHaveProperty('sourceAssetId');
  expect(await database.writerNotebookAssets.count()).toBe(0);
  expect(await sdk.listPages(book.id)).toEqual([page]);
  await expect(sdk.rotatePage(page.id, 90)).rejects.toThrow();
  await expect(makeSdk(database, 'other').addPaperPage(book.id)).rejects.toThrow();
  const next = await sdk.addPaperPage(book.id);
  await sdk.movePage(next.id, 0);
  expect((await sdk.listPages(book.id)).map(({ id }) => id)).toEqual([next.id, page.id]);
});
