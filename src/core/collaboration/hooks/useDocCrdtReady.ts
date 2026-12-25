import { useCallback, useEffect, useState } from 'react';
import { db } from '@/core/database/db';
import { reconcileDocForMount } from '@/core/sync/reconciliation';
import { crdtMountFailDocId } from '@/app/bootstrap/e2eFaults';

/**
 * The mount-gate state for a document's editor:
 * - `pending` — reconciliation is in flight; the editor stays unmounted;
 * - `ready` — the CRDT equals the row body; the editor may mount;
 * - `failed` — reconciliation threw; the editor must **not** mount over
 *   unverified state. Carries a `retry` to run the gate again.
 */
export type DocCrdtReadiness =
  | { state: 'pending' }
  | { state: 'ready'; body: string }
  | { state: 'failed'; error: Error; retry: () => void };

const toError = (value: unknown): Error =>
  value instanceof Error ? value : new Error(String(value));

/**
 * Gate the editor mount until the document's CRDT log has been reconciled against
 * its current row body. A failed reconciliation keeps the editor closed rather
 * than mounting over an empty or stale Y.Doc (which a later autosave could persist
 * over the real body). Key the gate on the document alone. The queued read
 * supplies the body, so a later autosave does not remount the editor.
 */
export const useDocCrdtReady = (docId: string): DocCrdtReadiness => {
  const [readiness, setReadiness] = useState<DocCrdtReadiness>({ state: 'pending' });
  const [attempt, setAttempt] = useState(0);
  const [lastDocId, setLastDocId] = useState(docId);

  // Adjust during render (React's sanctioned pattern for prop-driven state):
  // switching documents must not commit a frame that still carries the previous
  // doc's `ready` — that stale frame mounts the new editor once, the effect
  // below then unmounts it (`pending`), and reconciliation remounts it: a
  // visible flash on every doc switch.
  if (lastDocId !== docId) {
    setLastDocId(docId);
    setReadiness({ state: 'pending' });
  }

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setReadiness({ state: 'pending' });
    const run =
      docId === crdtMountFailDocId()
        ? Promise.reject(new Error('forced CRDT mount failure (E2E)'))
        : reconcileDocForMount(docId, db);
    run
      .then((result) => {
        if (!result) throw new Error('Document unavailable during editor mount');
        if (active) setReadiness({ state: 'ready', body: result.body });
      })
      .catch((error: unknown) => {
        if (active) setReadiness({ state: 'failed', error: toError(error), retry });
      });
    return () => {
      active = false;
    };
  }, [docId, attempt, retry]);

  return readiness;
};
