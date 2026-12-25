import { render, renderHook, waitFor, act } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { db } from '@/core/database/db';
import { sampleMetadata, serializedBody } from '@/shared/testing/fixtures/fixtures';
import { seedDocCrdt, writeDocBodyBaseline } from '@/features/documents/services';
import { collabStore } from '@/core/collaboration/collabStore';
import { serializeDocSnapshot } from '@/core/collaboration/yjs/snapshot';
import { seedFromLexicalJson } from '@/core/collaboration/yjs/seed';
import { reconcileDocForMount as realReconcile } from '@/core/sync/reconciliation/reconcileDocForMount';
import type { MountReconcileAction } from '@/core/sync/reconciliation';

const reconcileMock = vi.fn(realReconcile);
vi.mock('@/core/sync/reconciliation', () => ({
  reconcileDocForMount: (docId: string, body: string) => reconcileMock(docId, body),
}));

const { useDocCrdtReady } = await import('./useDocCrdtReady');

const DOC = 'd1';
const BODY = serializedBody('recovered content');

const logSnapshot = async (docId: string): Promise<string> => {
  const rows = await db.docUpdates.where('docId').equals(docId).toArray();
  return serializeDocSnapshot(docId, rows.map((row) => row.payload));
};

const canonicalSeed = (docId: string, body: string): string =>
  serializeDocSnapshot(docId, [seedFromLexicalJson(docId, body)]);

interface Deferred {
  promise: Promise<MountReconcileAction>;
  resolve: () => void;
  reject: (error: Error) => void;
}
const deferred = (): Deferred => {
  let settle: (action: MountReconcileAction) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<MountReconcileAction>((res, rej) => {
    settle = res;
    reject = rej;
  });
  return {
    promise,
    resolve: () => {
      settle('accepted');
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

    const { result } = renderHook(() => useDocCrdtReady(DOC, BODY));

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

    const { result } = renderHook(() => useDocCrdtReady(DOC, pulled));

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, pulled));
  });

  it('keeps unsaved keystrokes when the row still equals the local baseline', async () => {
    const typed = serializedBody('typed but not yet autosaved');
    const staleRow = serializedBody('stale body');
    await seedDocCrdt(DOC, typed);
    await writeDocBodyBaseline(DOC, staleRow);

    const { result } = renderHook(() => useDocCrdtReady(DOC, staleRow));

    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(await logSnapshot(DOC)).toBe(canonicalSeed(DOC, typed));
  });

  it('does not re-run reconciliation (or remount) when only the body changes', async () => {
    await seedDocCrdt(DOC, BODY);
    await writeDocBodyBaseline(DOC, BODY);
    const { result, rerender } = renderHook(
      ({ body }: { body: string }) => useDocCrdtReady(DOC, body),
      { initialProps: { body: BODY } },
    );
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    const deleteSpy = vi.spyOn(collabStore, 'deleteDoc');

    rerender({ body: serializedBody('locally edited body') });

    expect(result.current.state).toBe('ready');
    expect(deleteSpy).not.toHaveBeenCalled();
    deleteSpy.mockRestore();
  });

  it('keeps the editor gate closed (failed, never ready) when reconciliation rejects', async () => {
    reconcileMock.mockReset();
    reconcileMock.mockRejectedValue(new Error('reconcile boom'));

    const { result } = renderHook(() => useDocCrdtReady(DOC, BODY));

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
      .mockResolvedValueOnce('accepted');

    const { result } = renderHook(() => useDocCrdtReady(DOC, BODY));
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
    reconcileMock.mockResolvedValue('accepted');

    // Record each *committed* readiness frame — the flash is a committed frame
    // where the new doc briefly renders with the previous doc's `ready`,
    // mounting the editor before the gate unmounts it again.
    const frames: string[] = [];
    const Probe = ({ id }: { id: string }) => {
      const readiness = useDocCrdtReady(id, BODY);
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
    reconcileMock.mockResolvedValue('accepted');

    const { result, rerender } = renderHook(
      ({ id }: { id: string }) => useDocCrdtReady(id, BODY),
      { initialProps: { id: 'a' } },
    );
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });

    rerender({ id: 'b' });
    await waitFor(() => {
      expect(result.current.state).toBe('ready');
    });
    expect(reconcileMock).toHaveBeenLastCalledWith('b', BODY);
  });

  it('does not update state after unmount', async () => {
    const gate = deferred();
    reconcileMock.mockReset();
    reconcileMock.mockReturnValue(gate.promise);

    const { result, unmount } = renderHook(() => useDocCrdtReady(DOC, BODY));
    expect(result.current.state).toBe('pending');
    unmount();

    gate.resolve();
    await gate.promise;
    // The resolution after unmount was ignored — no ready transition, no warning.
    expect(result.current.state).toBe('pending');
  });
});
