import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { act, render, waitFor } from '@/shared/testing/test-utils';
import { db } from '@/core/database/db';
import { FIXED_TIME, sampleMetadata, serializedBody } from '@/shared/testing/fixtures/fixtures';
import type { Doc } from '@/core/database/schema';

const editorMocks = vi.hoisted(() => ({
  capturedOnChange: undefined as ((s: string) => void) | undefined,
  mountCount: 0,
  persistedBody: '',
  crdtState: 'ready' as 'pending' | 'ready' | 'failed',
  retry: (): void => undefined,
}));

vi.mock('@/core/collaboration/hooks/useCollab', () => ({
  useCollab: () => ({
    providerFactory: () => ({}),
    username: 'Ada',
    cursorColor: 'var(--presence-1)',
  }),
}));

// The CRDT-seed gate is exercised in its own hook test + e2e; here it is forced
// ready by default so the editor-wiring assertions stay synchronous, and toggled
// to pending/failed in the dedicated gate tests below.
vi.mock('@/core/collaboration/hooks/useDocCrdtReady', () => ({
  useDocCrdtReady: () =>
    editorMocks.crdtState === 'failed'
      ? { state: 'failed', error: new Error('gate failed'), retry: editorMocks.retry }
      : { state: editorMocks.crdtState, body: NEW_BODY },
}));

vi.mock('@/editor/EditorFacade', async () => {
  const { useEffect } = await import('react');
  return {
    Editor: (props: {
      docId: string;
      mode: string;
      placeholder?: string;
      persistedBody: string;
      locked?: boolean;
      onChange?: (s: string) => void;
    }) => {
      editorMocks.capturedOnChange = props.onChange;
      editorMocks.persistedBody = props.persistedBody;
      useEffect(() => {
        editorMocks.mountCount += 1;
      }, []);
      return (
      <button
      type="button"
      data-testid="editor-stub"
      data-mode={props.mode}
      data-doc-id={props.docId}
      data-locked={props.locked ? 'true' : undefined}
      data-placeholder={props.placeholder}
        onClick={() => props.onChange?.(NEW_BODY)}
      >
        editor
      </button>
      );
    },
  };
});

const { WriteSurface } = await import('./WriteSurface');

const NEW_BODY = serializedBody('rewritten');

const doc: Doc = {
  ...sampleMetadata(),
  id: 'd1',
  spaceId: 's1',
  sectionId: 'sec1',
  name: 'Sample',
  body: serializedBody('hello world'),
  meta: { wordCount: 2 },
  updatedAt: FIXED_TIME,
};

describe('WriteSurface', () => {
  afterEach(() => {
    editorMocks.crdtState = 'ready';
  });

  it('holds the editor back until the CRDT log is ready (no blank mount over a wiped log)', () => {
    editorMocks.crdtState = 'pending';
    const { queryByTestId } = render(<WriteSurface doc={doc} mode="write" />);
    expect(queryByTestId('editor-stub')).toBeNull();
  });

  it('keeps the editor closed and shows a retryable error when the gate fails', async () => {
    const retry = vi.fn();
    editorMocks.crdtState = 'failed';
    editorMocks.retry = retry;
    const { queryByTestId, getByRole } = render(
      <WriteSurface doc={doc} mode="write" />,
    );

    expect(queryByTestId('editor-stub')).toBeNull();
    expect(getByRole('alert')).toHaveTextContent(/couldn't open this document/i);

    await userEvent.click(getByRole('button', { name: /try again/i }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('remounts the editor when another tab signals a reload for this doc', async () => {
    const { broadcastDocReload } = await import('@/core/collaboration/docReloadChannel');
    editorMocks.mountCount = 0;
    render(<WriteSurface doc={doc} mode="write" />);
    expect(editorMocks.mountCount).toBe(1);

    await act(async () => {
      broadcastDocReload([doc.id]);
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(editorMocks.mountCount).toBe(2);
  });

  it('does not remount when the reload is for a different doc', async () => {
    const { broadcastDocReload } = await import('@/core/collaboration/docReloadChannel');
    editorMocks.mountCount = 0;
    render(<WriteSurface doc={doc} mode="write" />);
    expect(editorMocks.mountCount).toBe(1);

    await act(async () => {
      broadcastDocReload(['some-other-doc']);
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(editorMocks.mountCount).toBe(1);
  });

  it('uses the reconciled body as the initial save baseline when the view rendered older text', () => {
    render(<WriteSurface doc={doc} mode="read" />);
    expect(editorMocks.persistedBody).toBe(NEW_BODY);
  });

  it('renders editor stub with doc body and mode', () => {
    const { container, getByTestId } = render(
      <WriteSurface doc={doc} mode="write" />,
    );
    const stub = getByTestId('editor-stub');
    // Explicitly pin the wiring the snapshot would otherwise silently absorb:
    // the editor receives the doc id (content now flows through the CRDT, not a
    // body prop), the active mode, and is not locked.
    expect(stub).toHaveAttribute('data-mode', 'write');
    expect(stub).toHaveAttribute('data-doc-id', doc.id);
    expect(stub).not.toHaveAttribute('data-locked');
    expect(container).toMatchSnapshot();
  });

  it('persists the serialized editor value to Dexie when the editor fires onChange', async () => {
    await db.docs.put(doc);
    const { getByTestId } = render(<WriteSurface doc={doc} mode="write" />);
    await userEvent.click(getByTestId('editor-stub'));
    await waitFor(async () => {
      const fresh = await db.docs.get(doc.id);
      expect(fresh?.body).toBe(NEW_BODY);
    });
  });

  it('caches the recomputed word count without clobbering other meta', async () => {
    const withStatus: Doc = { ...doc, meta: { wordCount: 2, status: 'draft' } };
    await db.docs.put(withStatus);
    const { getByTestId } = render(<WriteSurface doc={withStatus} mode="write" />);
    await userEvent.click(getByTestId('editor-stub'));
    await waitFor(async () => {
      const fresh = await db.docs.get(doc.id);
      expect(fresh?.meta.wordCount).toBe(1);
      expect(fresh?.meta.status).toBe('draft');
    });
  });

  it('does not revert Inspector meta written after render while a save is pending', async () => {
    const stale: Doc = { ...doc, meta: { wordCount: 2, status: 'draft' } };
    await db.docs.put(stale);
    const { getByTestId } = render(<WriteSurface doc={stale} mode="write" />);

    // Wrap the Dexie write in act(): it spans several async ticks, during which
    // the mount-time Inspector-config live query resolves and re-renders
    // WriteSurface. Keeping act() open ensures that re-render is wrapped.
    await act(async () => {
      await db.docs.update(doc.id, {
        'meta.status': 'complete',
        'meta.wordLimit': 500,
      });
    });

    await userEvent.click(getByTestId('editor-stub'));

    await waitFor(async () => {
      const fresh = await db.docs.get(doc.id);
      expect(fresh?.meta.wordCount).toBe(1);
      expect(fresh?.meta.status).toBe('complete');
      expect(fresh?.meta.wordLimit).toBe(500);
    });
  });

  it('saves a pending edit to the doc it was typed in, not the doc shown after a switch', async () => {
    const docB: Doc = {
      ...doc,
      id: 'd2',
      name: 'Other',
      body: serializedBody('other body'),
      meta: { wordCount: 2 },
    };
    await db.docs.put(doc);
    await db.docs.put(docB);

    const { rerender } = render(<WriteSurface doc={doc} mode="write" />);
    const flushForDocA = editorMocks.capturedOnChange;
    rerender(<WriteSurface doc={docB} mode="write" />);
    flushForDocA?.(serializedBody('pending-edit-from-doc-a'));

    await waitFor(async () => {
      const freshA = await db.docs.get(doc.id);
      const freshB = await db.docs.get(docB.id);
      expect(freshA?.body).toBe(serializedBody('pending-edit-from-doc-a'));
      expect(freshB?.body).toBe(serializedBody('other body'));
    });
  });

  it('shows no lock banner and leaves the editor editable when unlocked', () => {
    const { queryByTestId, getByTestId } = render(
      <WriteSurface doc={doc} mode="write" />,
    );
    expect(queryByTestId('doc-lock-banner')).toBeNull();
    expect(getByTestId('editor-stub')).not.toHaveAttribute('data-locked');
  });

  it('shows the lock banner and locks the editor when locked', () => {
    const { getByTestId } = render(
      <WriteSurface doc={doc} mode="write" locked />,
    );
    expect(getByTestId('doc-lock-banner')).toBeInTheDocument();
    expect(getByTestId('editor-stub')).toHaveAttribute('data-locked', 'true');
  });

  it('unlocks by resetting the status to draft from the banner action', async () => {
    const locked: Doc = { ...doc, meta: { ...doc.meta, status: 'complete' } };
    await db.docs.put(locked);
    const { getByRole } = render(
      <WriteSurface doc={locked} mode="write" locked />,
    );
    await userEvent.click(getByRole('button', { name: /unlock to edit/i }));
    await waitFor(async () => {
      const fresh = await db.docs.get(doc.id);
      expect(fresh?.meta.status).toBe('draft');
    });
  });
});
