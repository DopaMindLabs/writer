import { act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/test/test-utils';
import { useUI } from '@/store/ui';
import { db } from '@/db/db';
import type { Doc, Revision } from '@/db/schema';
import {
  sampleDoc,
  sampleMetadata,
  sampleSpace,
  sampleSection,
  serializedBody,
} from '@/test/fixtures';
import { stubPhoneViewport } from '@/test/viewport';
import { registerEditorHandle } from '@/lib/collab/editorRegistry';
import { VersionHistoryModal } from './VersionHistoryModal';

const doc: Doc = {
  ...sampleDoc,
  body: serializedBody('the quick brown fox'),
  meta: { wordCount: 4 },
};

const makeRevision = (overrides: Partial<Revision>): Revision => ({
  ...sampleMetadata(),
  id: overrides.id ?? 'r',
  docId: overrides.docId ?? doc.id,
  body: overrides.body ?? serializedBody('body'),
  text: overrides.text ?? 'body',
  wordCount: overrides.wordCount ?? 1,
  kind: overrides.kind ?? 'manual',
  createdAt: overrides.createdAt ?? Date.now(),
  pinned: overrides.pinned,
  label: overrides.label,
});

const openModal = (): void => {
  act(() => {
    useUI.getState().setVersionModalOpen(true);
    useUI.getState().setCompareRevisionIds({ base: null, compare: null });
    useUI.getState().setDiffMode('side-by-side');
  });
};

describe('VersionHistoryModal', () => {
  beforeEach(async () => {
    await db.spaces.put(sampleSpace);
    await db.sections.put(sampleSection);
    await db.docs.put(doc);
  });

  it('shows an empty state when there are no revisions', async () => {
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);
    await waitFor(() => {
      expect(screen.getByTestId('version-modal-list')).toHaveTextContent(
        /no versions yet/i,
      );
    });
  });

  it('lists revisions and diffs the selected one against current text', async () => {
    await db.revisions.put(
      makeRevision({ id: 'rev1', text: 'the slow brown fox', createdAt: 10 }),
    );
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);

    await waitFor(() => {
      expect(screen.getByTestId('version-modal-item-rev1')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByTestId('diff-view')).toBeInTheDocument();
    });
    expect(screen.getByTestId('diff-view')).toHaveTextContent(/quick/);
  });

  it('toggles between inline and side-by-side diff layouts', async () => {
    await db.revisions.put(
      makeRevision({ id: 'rev1', text: 'the slow brown fox', createdAt: 10 }),
    );
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);

    await waitFor(() => {
      expect(screen.getByTestId('diff-mode-toggle')).toBeInTheDocument();
    });
    expect(useUI.getState().diffMode).toBe('side-by-side');
    await userEvent.click(screen.getByTestId('diff-mode-toggle'));
    expect(useUI.getState().diffMode).toBe('inline');
  });

  it('pins a revision from the list', async () => {
    await db.revisions.put(makeRevision({ id: 'rev1', createdAt: 10 }));
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);

    const pinBtn = await screen.findByLabelText('Pin');
    await userEvent.click(pinBtn);
    await waitFor(async () => {
      const stored = await db.revisions.get('rev1');
      expect(stored?.pinned).toBe(true);
    });
  });

  it('restores a version through the confirm dialog (no native popup)', async () => {
    await db.revisions.put(
      makeRevision({ id: 'rev1', text: 'old text', body: serializedBody('old text'), createdAt: 10 }),
    );
    // The doc's editor is mounted behind the modal in the app; restore replays
    // the body through its live handle.
    const restoreBody = vi.fn();
    const unregister = registerEditorHandle(doc.id, { restoreBody });
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);

    await userEvent.click(await screen.findByTestId('modal-restore'));
    await userEvent.click(await screen.findByTestId('confirm-dialog-confirm'));

    await waitFor(async () => {
      const updated = await db.docs.get(doc.id);
      expect(updated?.body).toBe(serializedBody('old text'));
    });
    const rows = await db.revisions.where('docId').equals(doc.id).toArray();
    expect(rows.some((r) => r.label === 'pre-restore')).toBe(true);
    expect(restoreBody).toHaveBeenCalledWith(serializedBody('old text'));
    unregister();
  });

  it('does not restore when the confirm dialog is cancelled', async () => {
    await db.revisions.put(
      makeRevision({ id: 'rev1', text: 'old text', body: serializedBody('old text'), createdAt: 10 }),
    );
    openModal();
    renderWithProviders(<VersionHistoryModal doc={doc} />);

    await userEvent.click(await screen.findByTestId('modal-restore'));
    await userEvent.click(await screen.findByTestId('confirm-dialog-cancel'));

    const updated = await db.docs.get(doc.id);
    expect(updated?.body).toBe(serializedBody('the quick brown fox'));
  });

  describe('on a phone', () => {
    beforeEach(() => { stubPhoneViewport(); });
    afterEach(() => { vi.restoreAllMocks(); });

    it('steps from the list into one version and back', async () => {
      await db.revisions.put(makeRevision({ id: 'r1', text: 'the slow brown fox' }));
      openModal();
      renderWithProviders(<VersionHistoryModal doc={doc} />);
      await userEvent.click(await screen.findByTestId('version-modal-item-r1'));
      // One column, whatever layout was chosen on a wider screen.
      expect(screen.queryByTestId('diff-mode-toggle')).not.toBeInTheDocument();
      expect(screen.getByTestId('diff-view')).toHaveTextContent('slow');
      expect(screen.getByTestId('version-modal-list')).toHaveClass('max-md:hidden');
      await userEvent.click(screen.getByTestId('version-back'));
      expect(screen.getByTestId('version-modal-list')).not.toHaveClass('max-md:hidden');
    });

    it('filters to pinned and to named versions', async () => {
      await db.revisions.bulkPut([
        makeRevision({ id: 'plain', createdAt: 3 }),
        makeRevision({ id: 'pinned', pinned: true, createdAt: 2 }),
        makeRevision({ id: 'named', label: 'Before the cut', createdAt: 1 }),
      ]);
      openModal();
      renderWithProviders(<VersionHistoryModal doc={doc} />);
      await screen.findByTestId('version-modal-item-plain');
      await userEvent.click(screen.getByRole('button', { name: 'Pinned' }));
      expect(screen.getByTestId('version-modal-item-pinned')).toBeInTheDocument();
      expect(screen.queryByTestId('version-modal-item-plain')).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Named' }));
      expect(screen.getByTestId('version-modal-item-named')).toBeInTheDocument();
      expect(screen.queryByTestId('version-modal-item-pinned')).not.toBeInTheDocument();
    });
  });
});
