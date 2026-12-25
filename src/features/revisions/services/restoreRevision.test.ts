import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/core/database/db';
import { registerEditorHandle } from '@/core/collaboration/editorRegistry';
import { sampleDoc, sampleMetadata, sampleSpace, sampleSection } from '@/shared/testing/fixtures/fixtures';
import { createRevision } from './createRevision';
import { restoreRevision } from './restoreRevision';
import { InvariantError } from '@/shared/utils/invariant';
import { serializedBody } from '@/shared/testing/fixtures/fixtures';

describe('restoreRevision', () => {
  let restoreBody: ReturnType<typeof vi.fn<(serialized: string) => Promise<void>>>;
  let unregister: () => void;

  beforeEach(async () => {
    restoreBody = vi.fn<(serialized: string) => Promise<void>>(async () => {});
    unregister = registerEditorHandle(sampleDoc.id, { restoreBody });
    await db.spaces.put(sampleSpace);
    await db.sections.put(sampleSection);
    await db.docs.put({ ...sampleDoc, body: serializedBody('current body'), meta: { wordCount: 2 } });
  });

  afterEach(() => {
    unregister();
  });

  it('restores the target body and snapshots the current state first', async () => {
    const target = await createRevision(sampleDoc.id, serializedBody('old body text'), {
      kind: 'manual',
      now: () => 1000,
    });

    await restoreRevision(sampleDoc.id, target.id, { now: () => 5000 });

    const doc = await db.docs.get(sampleDoc.id);
    expect(doc?.body).toBe(serializedBody('old body text'));
    expect(doc?.updatedAt).toBe(5000);

    const safety = (await db.revisions.where('docId').equals(sampleDoc.id).toArray())
      .find((r) => r.label === 'pre-restore');
    expect(safety).toBeDefined();
    expect(safety?.body).toBe(serializedBody('current body'));
    expect(safety?.kind).toBe('manual');
  });

  it('replays the restored body through the live editor', async () => {
    const target = await createRevision(sampleDoc.id, serializedBody('old body text'), {
      kind: 'manual',
    });

    await restoreRevision(sampleDoc.id, target.id);

    expect(restoreBody).toHaveBeenCalledTimes(1);
    expect(restoreBody).toHaveBeenCalledWith(serializedBody('old body text'));
  });

  it('rejects when no live editor is mounted for the doc', async () => {
    unregister();
    const target = await createRevision(sampleDoc.id, serializedBody('old body text'), {
      kind: 'manual',
    });

    await expect(
      restoreRevision(sampleDoc.id, target.id),
    ).rejects.toBeInstanceOf(InvariantError);
  });

  it('rejects an unknown revision id', async () => {
    await expect(
      restoreRevision(sampleDoc.id, 'nope'),
    ).rejects.toBeInstanceOf(InvariantError);
  });

  it('rejects a revision that belongs to a different document', async () => {
    // createRevision derives its access scope from the doc row, so the other
    // document must exist before a revision can be taken of it.
    await db.docs.put({ ...sampleDoc, id: 'other-doc', name: 'Other Doc' });
    const other = await createRevision('other-doc', serializedBody('x'), { kind: 'manual' });
    await expect(
      restoreRevision(sampleDoc.id, other.id),
    ).rejects.toBeInstanceOf(InvariantError);
  });

  it('rejects when the document has been deleted between revision and restore', async () => {
    const target = await createRevision(sampleDoc.id, serializedBody('old body'), {
      kind: 'manual',
    });
    await db.docs.delete(sampleDoc.id);
    await expect(
      restoreRevision(sampleDoc.id, target.id),
    ).rejects.toBeInstanceOf(InvariantError);
  });

  it('rejects a corrupt Lexical body instead of writing it over the doc', async () => {
    const corrupt =
      '{"root":{"children":[{"type":"no-such-node","version":1}],' +
      '"direction":null,"format":"","indent":0,"type":"root","version":1}}';
    await db.revisions.put({
      ...sampleMetadata(),
      id: 'rev-corrupt',
      docId: sampleDoc.id,
      body: corrupt,
      text: '',
      wordCount: 0,
      kind: 'manual',
      createdAt: 1000,
    });

    await expect(
      restoreRevision(sampleDoc.id, 'rev-corrupt'),
    ).rejects.toBeInstanceOf(InvariantError);

    const doc = await db.docs.get(sampleDoc.id);
    expect(doc?.body).toBe(serializedBody('current body'));
    const snapshots = (
      await db.revisions.where('docId').equals(sampleDoc.id).toArray()
    ).filter((r) => r.label === 'pre-restore');
    expect(snapshots).toHaveLength(0);
  });

  it('falls back to Date.now when no clock is supplied', async () => {
    const target = await createRevision(sampleDoc.id, serializedBody('old body'), {
      kind: 'manual',
      now: () => 1000,
    });
    const before = Date.now();
    await restoreRevision(sampleDoc.id, target.id);
    const after = Date.now();
    const doc = await db.docs.get(sampleDoc.id);
    expect(doc?.updatedAt).toBeGreaterThanOrEqual(before);
    expect(doc?.updatedAt).toBeLessThanOrEqual(after);
  });
});
