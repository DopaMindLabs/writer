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
 * over the real body). Use the editor's React key so a mode change or a restore
 * gets a fresh baseline. An ordinary autosave leaves that key unchanged.
 */
export const useDocCrdtReady = (docId: string, editorKey = docId): DocCrdtReadiness => {
  const [readiness, setReadiness] = useState<DocCrdtReadiness>({ state: 'pending' });
  const [attempt, setAttempt] = useState(0);
  const [lastEditorKey, setLastEditorKey] = useState(editorKey);

  // Adjust during render (React's sanctioned pattern for prop-driven state):
  // a new editor must not commit a frame that still carries the previous
  // editor's `ready` — that stale frame mounts the new editor once, the effect
  // below then unmounts it (`pending`), and reconciliation remounts it: a
  // visible flash on every doc switch.
  if (lastEditorKey !== editorKey) {
    setLastEditorKey(editorKey);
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
  }, [docId, editorKey, attempt, retry]);

  return readiness;
};
