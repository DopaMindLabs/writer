import { db } from '@/core/database/db';
import { EMPTY_LEXICAL_JSON } from '@/features/documents/services/emptyBody';
import { docBodyBaselineKey } from '@/features/documents/services';
import { collabSeedKey } from '@/core/collaboration/seedKey';
import { deleteSpaceCascade } from './deleteSpaceCascade';
import { FIXED_TIME, sampleMetadata } from '@/shared/testing/fixtures/fixtures';

const seedSpace = async (spaceId: string) => {
  await db.spaces.put({
    ...sampleMetadata(spaceId),
    id: spaceId,
    tag: 'tst',
    name: `Space ${spaceId}`,
    shared: false,
    template: 'test-tpl',
    createdAt: FIXED_TIME,
    updatedAt: FIXED_TIME,
  });
  await db.docs.put({
    ...sampleMetadata(spaceId),
    id: `doc-${spaceId}`,
    spaceId,
    sectionId: `sec-${spaceId}`,
    name: 'Doc',
    body: EMPTY_LEXICAL_JSON,
    meta: { wordCount: 0 },
    updatedAt: FIXED_TIME,
  });
  await db.noteAttachments.put({
    ...sampleMetadata(spaceId),
    id: `att-${spaceId}`,
    noteId: `note-${spaceId}`,
    spaceId,
    name: 'a.png',
    mime: 'image/png',
    size: 1,
    blob: new Blob(['x']),
    createdAt: FIXED_TIME,
  });
  await db.writerNotebooks.put({
    ...sampleMetadata(spaceId),
    id: `notebook-${spaceId}`,
    spaceId,
    title: 'Field notebook',
    createdAt: FIXED_TIME,
    updatedAt: FIXED_TIME,
  });
  await db.writerNotebookPages.put({
    ...sampleMetadata(spaceId),
    id: `page-${spaceId}`,
    notebookId: `notebook-${spaceId}`,
    spaceId,
    order: 0,
    sourceAssetId: `source-${spaceId}`,
    thumbnailAssetId: `thumbnail-${spaceId}`,
    width: 100,
    height: 200,
    rotation: 0,
    createdAt: FIXED_TIME,
    updatedAt: FIXED_TIME,
  });
  await db.writerNotebookAssets.bulkPut([
    {
      ...sampleMetadata(spaceId),
      id: `source-${spaceId}`,
      notebookId: `notebook-${spaceId}`,
      pageId: `page-${spaceId}`,
      spaceId,
      kind: 'source',
      mime: 'image/webp',
      size: 1,
      blob: new Blob(['x'], { type: 'image/webp' }),
      createdAt: FIXED_TIME,
    },
    {
      ...sampleMetadata(spaceId),
      id: `thumbnail-${spaceId}`,
      notebookId: `notebook-${spaceId}`,
      pageId: `page-${spaceId}`,
      spaceId,
      kind: 'thumbnail',
      mime: 'image/webp',
      size: 1,
      blob: new Blob(['x'], { type: 'image/webp' }),
      createdAt: FIXED_TIME,
    },
  ]);
  await db.revisions.put({
    ...sampleMetadata(spaceId),
    id: `rev-${spaceId}`,
    docId: `doc-${spaceId}`,
    body: '',
    text: '',
    wordCount: 0,
    kind: 'manual',
    createdAt: FIXED_TIME,
  });
  await db.docUpdates.add({
    docId: `doc-${spaceId}`,
    engine: 'yjs',
    formatVersion: 1,
    payload: new Uint8Array([1, 2, 3]),
    createdAt: FIXED_TIME,
  });
  await db.meta.put({
    key: collabSeedKey(`doc-${spaceId}`),
    value: { seededAt: FIXED_TIME },
  });
  await db.meta.put({
    key: docBodyBaselineKey(`doc-${spaceId}`),
    value: EMPTY_LEXICAL_JSON,
  });
  await db.media.put({
    id: `media-${spaceId}`,
    spaceId,
    name: 'f.pdf',
    mime: 'application/pdf',
    size: 3,
    pageCount: 1,
    blob: new Blob(['x']),
    createdAt: FIXED_TIME,
    updatedAt: FIXED_TIME,
  });
  await db.pdfAnnotations.put({
    id: `hl-${spaceId}`,
    mediaId: `media-${spaceId}`,
    spaceId,
    kind: 'highlight',
    page: 1,
    rects: [{ x: 0.1, y: 0.1, w: 0.2, h: 0.05 }],
    quote: 'q',
    color: 'yellow',
    author: 'me',
    createdAt: FIXED_TIME,
    updatedAt: FIXED_TIME,
  });
};

describe('deleteSpaceCascade', () => {
  beforeEach(async () => {
    await seedSpace('s1');
    await seedSpace('s2');
  });

  it('removes the selected space and its writing', async () => {
    await deleteSpaceCascade('s1');

    expect(await db.spaces.get('s1')).toBeUndefined();
    expect(await db.docs.get('doc-s1')).toBeUndefined();
    expect(await db.noteAttachments.get('att-s1')).toBeUndefined();
    expect(await db.revisions.get('rev-s1')).toBeUndefined();
    expect(await db.writerNotebooks.get('notebook-s1')).toBeUndefined();
    expect(await db.writerNotebookPages.get('page-s1')).toBeUndefined();
    expect(await db.writerNotebookAssets.get('source-s1')).toBeUndefined();
    expect(await db.writerNotebookAssets.get('thumbnail-s1')).toBeUndefined();
    expect(await db.docUpdates.where('docId').equals('doc-s1').count()).toBe(0);
    expect(await db.meta.get(collabSeedKey('doc-s1'))).toBeUndefined();
    expect(await db.meta.get(docBodyBaselineKey('doc-s1'))).toBeUndefined();
  });

  it('deletes the space’s media items and pdf highlights', async () => {
    await deleteSpaceCascade('s1');

    expect(await db.media.get('media-s1')).toBeUndefined();
    expect(await db.pdfAnnotations.get('hl-s1')).toBeUndefined();
  });

  it('leaves other spaces’ rows untouched', async () => {
    await deleteSpaceCascade('s1');

    expect(await db.spaces.get('s2')).toBeDefined();
    expect(await db.docs.get('doc-s2')).toBeDefined();
    expect(await db.noteAttachments.get('att-s2')).toBeDefined();
    expect(await db.revisions.get('rev-s2')).toBeDefined();
    expect(await db.writerNotebooks.get('notebook-s2')).toBeDefined();
    expect(await db.writerNotebookPages.get('page-s2')).toBeDefined();
    expect(await db.writerNotebookAssets.get('source-s2')).toBeDefined();
    expect(await db.writerNotebookAssets.get('thumbnail-s2')).toBeDefined();
    expect(await db.docUpdates.where('docId').equals('doc-s2').count()).toBe(1);
    expect(await db.meta.get(collabSeedKey('doc-s2'))).toBeDefined();
    expect(await db.meta.get(docBodyBaselineKey('doc-s2'))).toBeDefined();
    expect(await db.media.get('media-s2')).toBeDefined();
    expect(await db.pdfAnnotations.get('hl-s2')).toBeDefined();
  });
});
