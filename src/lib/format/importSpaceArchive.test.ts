import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/db/db';
import type { Doc, Note, Space } from '@/db/schema';
import type { DexieRow } from '@/lib/cloud/dexieRow';
import {
  readSpaceSnapshot,
  type SpaceSnapshot,
} from '@/lib/backup/buildSpaceMarkdownZip';
import { ATTACHMENT_BYTES, seedRichSpace } from '@/test/fixtures';
import { buildSpaceArchive } from './buildSpaceArchive';
import { parseSpaceArchive } from './parseSpaceArchive';
import { importSpaceArchive } from './importSpaceArchive';
import { createWriterNotebookSdk } from '@/lib/writerNotebookIntegration/createWriterNotebookSdk';
import { loadInk, saveInk } from '@/lib/writerNotebookIntegration/inkStore';
import { restoreSpaceArchive } from './restoreSpaceArchive';

const WHEN = 1704067200000;

const comparable = (snapshot: SpaceSnapshot): unknown => ({
  ...snapshot,
  attachments: snapshot.attachments.map((a) => ({ ...a, blob: undefined })),
  writerNotebookAssets: snapshot.writerNotebookAssets.map((asset) => ({
    ...asset,
    blob: undefined,
  })),
});

describe('importSpaceArchive', () => {
  beforeEach(async () => {
    await seedRichSpace();
  });

  const buildArchiveBlob = async (): Promise<Blob> =>
    buildSpaceArchive(await readSpaceSnapshot('s1'), WHEN);

  it('preserves editable handwriting and the adjacent photo through copy and restore', async () => {
    const sdk = createWriterNotebookSdk('s1');
    const folders = [{ id: 'logic', title: 'Logic' }, { id: 'revision', title: 'Revision' }];
    await db.writerNotebooks.update('notebook1', { folders });
    const page = await sdk.addPaperPage('notebook1', 'logic');
    const stored = await db.writerNotebookPages.get(page.id);
    if (stored?.kind !== 'ink') throw new Error('Missing ink page');
    await saveInk(stored, {
      guide: 'grid', remove: [], put: [{
        id: 'dot', order: 0, brush: 'pen', style: { color: '#566a8c', width: 3, opacity: 1 },
        points: [{ x: -7, y: 1, pressure: 0.3 }],
      }],
    });
    const expected = await loadInk(stored);
    const archive = await parseSpaceArchive(await buildArchiveBlob());
    const { spaceId } = await importSpaceArchive(archive);
    const copy = await readSpaceSnapshot(spaceId);
    expect(copy.writerNotebookPages).toHaveLength(2);
    const imported = copy.writerNotebookPages.find((p) => p.kind === 'ink');
    if (imported?.kind !== 'ink') throw new Error('Missing copy');
    expect(imported.notebookId).not.toBe(stored.notebookId);
    expect(copy.writerNotebooks[0].folders?.map((folder) => folder.title)).toEqual(['Logic', 'Revision']);
    expect(imported.folderId).toBe(copy.writerNotebooks[0].folders?.[0].id);
    expect(imported.folderId).not.toBe('logic');
    expect(await loadInk(imported)).toEqual(expected);
    const copied = copy.writerNotebookAssets.find((asset) => asset.pageId === imported.id);
    if (!copied) throw new Error('Missing copied stroke');
    await saveInk(imported, { put: [], remove: ['dot'] });
    await saveInk(imported, { put: [...expected.strokes], remove: [] });
    expect(await db.writerNotebookAssets.get(copied.id)).toMatchObject({ pageId: imported.id });
    await sdk.deletePage(page.id);
    await restoreSpaceArchive('s1', archive);
    expect(await loadInk(stored)).toEqual(expected);
    expect((await db.writerNotebooks.get('notebook1'))?.folders).toEqual(folders);
    expect((await db.writerNotebookPages.get(page.id))?.folderId).toBe('logic');
  });

  it('leaves no partial copy when a document cannot be seeded', async () => {
    const archive = await parseSpaceArchive(await buildArchiveBlob());
    archive.docs[0].body = '{';
    await expect(importSpaceArchive(archive)).rejects.toThrow();
    expect(await db.spaces.count()).toBe(1);
    expect(await db.docs.count()).toBe(archive.docs.length);
  });

  it('creates a new space with entirely fresh ids', async () => {
    const { spaceId } = await importSpaceArchive(
      await parseSpaceArchive(await buildArchiveBlob()),
    );

    expect(spaceId).not.toBe('s1');
    expect(await db.spaces.count()).toBe(2);

    const imported = await readSpaceSnapshot(spaceId);
    const originalIds = new Set([
      's1', 'sec1', 'sec1a', 'd1', 'n1', 'n2', 'c1', 'att1', 'ann1', 'cit1',
      'pal1', 'rev-base', 'rev-auto', 'rev-manual',
      'notebook1', 'notebook-page1', 'notebook-source1', 'notebook-thumbnail1',
      'notebook-vector1',
    ]);
    const importedIds = [
      imported.space.id,
      ...imported.sections.map((r) => r.id),
      ...imported.docs.map((r) => r.id),
      ...imported.notes.map((r) => r.id),
      ...imported.attachments.map((r) => r.id),
      ...imported.annotations.map((r) => r.id),
      ...imported.citations.map((r) => r.id),
      ...imported.connections.map((r) => r.id),
      ...imported.revisions.map((r) => r.id),
      ...imported.palettes.map((r) => r.id),
      ...imported.writerNotebooks.map((r) => r.id),
      ...imported.writerNotebookPages.map((r) => r.id),
      ...imported.writerNotebookAssets.map((r) => r.id),
    ];
    for (const id of importedIds) {
      expect(originalIds.has(id)).toBe(false);
    }
    expect(new Set(importedIds).size).toBe(importedIds.length);
  });

  it('preserves every cross-reference through the remap', async () => {
    const { spaceId } = await importSpaceArchive(
      await parseSpaceArchive(await buildArchiveBlob()),
    );
    const s = await readSpaceSnapshot(spaceId);

    const sectionIds = new Set(s.sections.map((r) => r.id));
    const docIds = new Set(s.docs.map((r) => r.id));
    const noteIds = new Set(s.notes.map((r) => r.id));
    const notebookIds = new Set(s.writerNotebooks.map((r) => r.id));
    const notebookPageIds = new Set(s.writerNotebookPages.map((r) => r.id));
    const notebookAssetIds = new Set(s.writerNotebookAssets.map((r) => r.id));

    const child = s.sections.find((r) => r.parentSectionId !== null);
    expect(child).toBeDefined();
    expect(sectionIds.has(child!.parentSectionId!)).toBe(true);
    expect(sectionIds.has(s.docs[0].sectionId)).toBe(true);

    const linked = s.notes.find((n) => n.linkedDocId !== undefined);
    expect(linked).toBeDefined();
    expect(docIds.has(linked!.linkedDocId!)).toBe(true);

    expect(noteIds.has(s.attachments[0].noteId)).toBe(true);
    expect(docIds.has(s.annotations[0].docId)).toBe(true);
    expect(noteIds.has(s.connections[0].fromNoteId)).toBe(true);
    expect(noteIds.has(s.connections[0].toNoteId)).toBe(true);
    for (const revision of s.revisions) {
      expect(docIds.has(revision.docId)).toBe(true);
    }
    expect(s.docInspectorConfig?.spaceId).toBe(spaceId);
    expect(await s.attachments[0].blob.text()).toBe(ATTACHMENT_BYTES);
    expect(notebookIds.has(s.writerNotebookPages[0].notebookId)).toBe(true);
    for (const asset of s.writerNotebookAssets) {
      expect(notebookIds.has(asset.notebookId)).toBe(true);
      expect(notebookPageIds.has(asset.pageId)).toBe(true);
    }
    if (s.writerNotebookPages[0].kind === 'ink') throw new Error('Expected photo');
    expect(notebookAssetIds.has(s.writerNotebookPages[0].sourceAssetId)).toBe(true);
    expect(notebookAssetIds.has(s.writerNotebookPages[0].thumbnailAssetId)).toBe(true);
    expect(notebookAssetIds.has(s.writerNotebookPages[0].vectorAssetId!)).toBe(true);
  });

  it('files an archive of a shared space into the importer\'s private realm', async () => {
    // Stamp the source rows as a shared space, the way sharing would.
    const spaceRows = db.table<DexieRow<Space>>('spaces');
    const docRows = db.table<DexieRow<Doc>>('docs');
    const noteRows = db.table<DexieRow<Note>>('notes');
    await spaceRows.update('s1', { realmId: 'rlm-someone-else' });
    await docRows.update('d1', { realmId: 'rlm-someone-else' });
    await noteRows.update('n1', { realmId: 'rlm-someone-else' });

    const { spaceId } = await importSpaceArchive(
      await parseSpaceArchive(await buildArchiveBlob()),
    );

    // The import belongs to whoever ran it: no realm travels with the archive,
    // or the rows would land in a realm the importer may not belong to.
    const space = await spaceRows.get(spaceId);
    expect(space?.realmId).toBeUndefined();
    const docs = await docRows.where('spaceId').equals(spaceId).toArray();
    expect(docs.every((doc) => doc.realmId === undefined)).toBe(true);
    const notes = await noteRows.where('spaceId').equals(spaceId).toArray();
    expect(notes.every((note) => note.realmId === undefined)).toBe(true);

    // The source keeps its realm — importing is a copy, not a move.
    expect((await spaceRows.get('s1'))?.realmId).toBe('rlm-someone-else');
  });

  it('leaves the original space untouched', async () => {
    const before = await readSpaceSnapshot('s1');
    await importSpaceArchive(await parseSpaceArchive(await buildArchiveBlob()));
    const after = await readSpaceSnapshot('s1');
    expect(comparable(after)).toEqual(comparable(before));
  });

  it('imports an archive without a doc-inspector config', async () => {
    await db.docInspectorConfigs.delete('s1');
    const { spaceId } = await importSpaceArchive(
      await parseSpaceArchive(await buildArchiveBlob()),
    );
    const imported = await readSpaceSnapshot(spaceId);
    expect(imported.docInspectorConfig).toBeNull();
  });

  it('imports into an empty database (the cross-device case)', async () => {
    const blob = await buildArchiveBlob();
    await Promise.all(db.tables.map((t) => t.clear()));

    const { spaceId } = await importSpaceArchive(await parseSpaceArchive(blob));
    const s = await readSpaceSnapshot(spaceId);
    expect(s.space.name).toBe('Test Space');
    expect(s.docs).toHaveLength(1);
    expect(s.notes).toHaveLength(2);
    expect(s.revisions).toHaveLength(3);
    expect(s.writerNotebooks).toHaveLength(1);
    expect(s.writerNotebookPages).toHaveLength(1);
    expect(s.writerNotebookAssets).toHaveLength(3);
  });
});
