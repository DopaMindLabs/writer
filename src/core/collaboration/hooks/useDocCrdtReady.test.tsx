import { render, renderHook, waitFor, act } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { db } from '@/core/database/db';
import { sampleMetadata, serializedBody } from '@/shared/testing/fixtures/fixtures';
import { seedDocCrdt, updateDocBody, writeDocBodyBaseline } from '@/features/documents/services';
import { canon, makeDoc } from '@/shared/testing/fixtures/reconcileFixtures';
import { collabStore } from '@/core/collaboration/collabStore';
import { serializeDocSnapshot } from '@/core/collaboration/yjs/serializeDocSnapshot';
import { seedFromLexicalJson } from '@/core/collaboration/yjs/seedFromLexicalJson';
import { reconcileDocForMount as realReconcile } from '@/core/sync/reconciliation/reconcileDocForMount';
import type { MountReconcileResult } from '@/core/sync/reconciliation';

const reconcileMock = vi.fn(realReconcile);
vi.mock('@/core/sync/reconciliation', () => ({
  reconcileDocForMount: (...args: Parameters<typeof realReconcile>) => reconcileMock(...args),
}));

const { useDocCrdtReady } = await import('./useDocCrdtReady');

const DOC = 'd1';
const BODY = serializedBody('recovered content');
const ACCEPTED = { action: 'accepted', body: BODY } as const;

const logSnapshot = async (docId: string): Promise<string> => {
  const rows = await db.docUpdates.where('docId').equals(docId).toArray();
  return serializeDocSnapshot(docId, rows.map((row) => row.payload));
};

const canonicalSeed = (docId: string, body: string): string =>
  serializeDocSnapshot(docId, [seedFromLexicalJson(docId, body)]);

interface Deferred {
  promise: Promise<MountReconcileResult>;
  resolve: () => void;
  reject: (error: Error) => void;
}
const deferred = (): Deferred => {
  let settle: (action: MountReconcileResult) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<MountReconcileResult>((res, rej) => {
    settle = res;
    reject = rej;
  });
  return {
    promise,
    resolve: () => {
      settle(ACCEPTED);
    },
    reject,
  };
};

describe('useDocCrdtReady', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    reconcileMock.mockReset();
    reconcileMock.mockImplementation(realReconcile);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('heals a wiped log from the row body and reports ready', async () => {
    await db.docs.add({
      ...sampleMetadata('s'),
      id: DOC, spaceId: 's', sectionId: 'x', name: 'd', body: BODY,
      meta: { wordCount: 0 }, updatedAt: 0,
    });

    const { result } = renderHook(() => useDocCrdtReady(DOC));

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, BODY));
  });

  it('reseeds a populated log that diverged from a body pulled while closed', async () => {
    const stale = serializedBody('stale local');
    const pulled = serializedBody('newer pulled');
    // The row exists with the pulled body — reconciliation snapshots the losing
    // CRDT as a revision, whose access scope is derived from the doc row.
    await db.docs.add({
      ...sampleMetadata('s'),
      id: DOC, spaceId: 's', sectionId: 'x', name: 'd', body: pulled,
      meta: { wordCount: 0 }, updatedAt: 0,
    });
    await seedDocCrdt(DOC, stale);
    await writeDocBodyBaseline(DOC, stale);

    const { result } = renderHook(() => useDocCrdtReady(DOC));

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, pulled));
  });

  it('opens the latest text when the previous view saves after the next view rendered', async () => {
    const initial = canon('before typing');
    const typed = canon('typed just before switching to Read');
    await db.docs.add(makeDoc(DOC, initial));
    await seedDocCrdt(DOC, typed);
    await writeDocBodyBaseline(DOC, initial);
    const rendered = await db.docs.get(DOC);
    await updateDocBody(DOC, typed);

    const { result } = renderHook(() => useDocCrdtReady(rendered!.id));
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });

    expect(result.current).toEqual({ state: 'ready', body: typed });
    expect(await logSnapshot(DOC)).toBe(typed);
    expect((await db.docs.get(DOC))?.body).toBe(typed);
    expect(await db.revisions.where('docId').equals(DOC).count()).toBe(0);
  });

  it('keeps unsaved keystrokes when the row still equals the local baseline', async () => {
    const typed = serializedBody('typed but not yet autosaved');
    const staleRow = serializedBody('stale body');
    await db.docs.add(makeDoc(DOC, staleRow));
    await seedDocCrdt(DOC, typed);
    await writeDocBodyBaseline(DOC, staleRow);

    const { result } = renderHook(() => useDocCrdtReady(DOC));

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, typed));
    expect(result.current).toEqual({ state: 'ready', body: canonicalSeed(DOC, typed) });
  });

  it('reads the new autosave baseline when a restore remounts the same document', async () => {
    const initial = canon('before restore');
    const restored = canon('restored in another tab');
    await db.docs.add(makeDoc(DOC, initial));
    await seedDocCrdt(DOC, initial);
    await writeDocBodyBaseline(DOC, initial);
    const { result, rerender } = renderHook(
      (key) => useDocCrdtReady(DOC, key),
      { initialProps: 'd1-write-0' },
    );
    await waitFor(() => {
      expect(result.current).toEqual({ state: 'ready', body: initial });
    });

    await updateDocBody(DOC, restored);
    await collabStore.deleteDoc(DOC);
    await seedDocCrdt(DOC, restored);
    rerender('d1-write-1');
    expect(result.current.state).toBe('pending');
    await waitFor(() => {
      expect(result.current).toEqual({ state: 'ready', body: restored });
    });
  });

  it('does not re-run reconciliation (or remount) when only the body changes', async () => {
    await db.docs.add(makeDoc(DOC, BODY));
    await seedDocCrdt(DOC, BODY);
    await writeDocBodyBaseline(DOC, BODY);
    const { result, rerender } = renderHook(
      (doc) => useDocCrdtReady(doc.id),
      { initialProps: makeDoc(DOC, BODY) },
    );
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    const deleteSpy = vi.spyOn(collabStore, 'deleteDoc');

    rerender(makeDoc(DOC, serializedBody('locally edited body')));
    expect(reconcileMock).toHaveBeenCalledTimes(1);

    expect(result.current.state).toBe('ready');
    expect(deleteSpy).not.toHaveBeenCalled();
    deleteSpy.mockRestore();
  });

  it('leaves the log intact if the document disappeared before the editor mounted', async () => {
    await seedDocCrdt(DOC, BODY);
    const { result } = renderHook(() => useDocCrdtReady(DOC));
    await waitFor(() => {
      expect(result.current.state).toBe('failed');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, BODY));
  });

  it('keeps the editor gate closed (failed, never ready) when reconciliation rejects', async () => {
    reconcileMock.mockReset();
    reconcileMock.mockRejectedValue(new Error('reconcile boom'));

    const { result } = renderHook(() => useDocCrdtReady(DOC));

    await waitFor(() => {
      expect(result.current.state).toBe('failed');
    });
    // It never reported ready.
    expect(result.current.state).not.toBe('ready');
  });

  it('retries from failed through pending to ready once reconciliation succeeds', async () => {
    reconcileMock.mockReset();
    reconcileMock
      .mockRejectedValueOnce(new Error('transient'))
      .mockResolvedValueOnce(ACCEPTED);

    const { result } = renderHook(() => useDocCrdtReady(DOC));
    await waitFor(() => {
      expect(result.current.state).toBe('failed');
    });

    const failed = result.current;
    if (failed.state !== 'failed') throw new Error('expected failed');
    act(() => {
      failed.retry();
    });

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(reconcileMock).toHaveBeenCalledTimes(2);
  });

  it('never commits a stale ready frame when switching documents (no flash)', async () => {
    reconcileMock.mockReset();
    reconcileMock.mockResolvedValue(ACCEPTED);

    // Record each *committed* readiness frame — the flash is a committed frame
    // where the new doc briefly renders with the previous doc's `ready`,
    // mounting the editor before the gate unmounts it again.
    const frames: string[] = [];
    const Probe = ({ id }: { id: string }) => {
      const readiness = useDocCrdtReady(id);
      useEffect(() => {
        frames.push(`${id}:${readiness.state}`);
      });
      return null;
    };

    const { rerender } = render(<Probe id="a" />);
    await waitFor(() => {
      expect(frames).toContain('a:ready');
    });

    frames.length = 0;
    rerender(<Probe id="b" />);
    await waitFor(() => {
      expect(frames).toContain('b:ready');
    });
    // The first committed frame for doc b must already be pending — a stale
    // `b:ready` first frame is the mount → unmount → remount flash.
    expect(frames[0]).toBe('b:pending');
  });

  it('invalidates the previous request when the document changes', async () => {
    reconcileMock.mockReset();
    reconcileMock.mockResolvedValue(ACCEPTED);

    const { result, rerender } = renderHook(
      ({ id }: { id: string }) => useDocCrdtReady(id),
      { initialProps: { id: 'a' } },
    );
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });

    rerender({ id: 'b' });
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(reconcileMock).toHaveBeenLastCalledWith('b', db);
  });

  it('does not update state after unmount', async () => {
    const gate = deferred();
    reconcileMock.mockReset();
    reconcileMock.mockReturnValue(gate.promise);

    const { result, unmount } = renderHook(() => useDocCrdtReady(DOC));
    expect(result.current.state).toBe('pending');
    unmount();

    gate.resolve();
    await gate.promise;
    // The resolution after unmount was ignored — no ready transition, no warning.
    expect(result.current.state).toBe('pending');
  });
});
