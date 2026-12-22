import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { act, fireEvent } from '@testing-library/react';
import { renderAtRoute, screen, waitFor } from '@/test/test-utils';
import { db } from '@/db/db';
import { FIXED_TIME, sampleMetadata, sampleSpace, serializedBody } from '@/test/fixtures';
import { stubPhoneViewport } from '@/test/viewport';
import type { Doc } from '@/db/schema';
import { useUI } from '@/store/ui';

vi.mock('@/editor/EditorFacade', () => ({
  Editor: (p: { docId: string; mode: string }) => (
    <div data-testid="editor-stub" data-mode={p.mode} data-doc-id={p.docId}>
      editor
    </div>
  ),
}));

// The library pane pulls the media facade (pdfjs) transitively; mock the seam so
// jsdom does not load real pdfjs.
const { getDocument } = vi.hoisted(() => ({ getDocument: vi.fn() }));
vi.mock('react-pdf', () => ({
  pdfjs: { getDocument, GlobalWorkerOptions: { workerSrc: '' } },
}));

const { SplitScreen } = await import('./Split');

const docA: Doc = {
  ...sampleMetadata(),
  id: 'd1',
  spaceId: 's1',
  sectionId: 'sec1',
  name: 'Left Doc',
  body: serializedBody('left body'),
  meta: { wordCount: 0 },
  updatedAt: FIXED_TIME,
};
const docB: Doc = {
  ...docA,
  id: 'd2',
  name: 'Right Doc',
  body: serializedBody('right body'),
};
const docC: Doc = {
  ...docA,
  id: 'd3',
  name: 'Third Doc',
  body: serializedBody('third'),
};

const seed = async () => {
  await db.spaces.put(sampleSpace);
  await db.docs.bulkPut([docA, docB, docC]);
};

const renderAt = (initialPath: string) =>
  renderAtRoute(<SplitScreen />, {
    path: '/s/:spaceId/d/:docId/split',
    initialEntries: [initialPath],
  });

// The editor waits for its document seed independently of the lazy PDF pane.
// Wait for both before checking the result of the pane's database query.
const renderMediaSplit = async (target: string) => {
  renderAt('/s/s1/d/d1/split?with=' + target);
  await screen.findByTestId('editor-stub');
  await act(vi.dynamicImportSettled);
};

describe('SplitScreen', () => {
  beforeEach(seed);

  describe('rendering', () => {
    it('should render both editor panes', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      // Each pane mounts its editor once its CRDT log is confirmed seeded, so
      // wait for both rather than the first match.
      await waitFor(() => {
        expect(screen.getAllByTestId('editor-stub')).toHaveLength(2);
      });
    });

    it('should redirect when params are missing', () => {
      const { queryByTestId } = renderAtRoute(<SplitScreen />, {
        path: '/orphan',
        initialEntries: ['/orphan'],
      });
      expect(queryByTestId('catch-all')).toBeInTheDocument();
    });

    it('should render BrainSpaceCanvas on the right when with=dump', async () => {
      renderAt('/s/s1/d/d1/split?with=dump');
      expect(await screen.findByTestId('brain-canvas')).toBeInTheDocument();
    });

    it('should render CitationsPane on the right when with=citations', async () => {
      renderAt('/s/s1/d/d1/split?with=citations');
      expect(await screen.findByTestId('citations-pane')).toBeInTheDocument();
    });

    it('should render the library on the right when with=library', async () => {
      await renderMediaSplit('library');
      const library = await screen.findByTestId('media-library-surface');
      expect(library.parentElement).toHaveClass('overflow-y-auto');
    });

    it('should render the in-pane reader when with=media:<id>, keeping the left editor', async () => {
      await renderMediaSplit('media:missing-media');
      // The pane resolves the id itself; a missing item shows the in-pane
      // missing state rather than navigating away — the split survives.
      expect(await screen.findByTestId('split-media-missing')).toBeInTheDocument();
      expect(screen.getByTestId('editor-stub')).toBeInTheDocument();
    });
  });

  describe('right-pane select', () => {
    it('should change the right pane when a different doc is picked', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      const select = (await screen.findByTestId(
        'split-right-pane-select',
      )) as HTMLSelectElement;
      expect(select).toHaveAttribute('aria-label', 'Right pane document');
      // The doc list is a live query, so the select is on screen before it has
      // any docs in it — picking one before then finds nothing to pick.
      await screen.findByRole('option', { name: 'Third Doc' });
      await userEvent.selectOptions(select, 'd3');
      await waitFor(() => { expect(select.value).toBe('d3'); });
    });

    it('should default the right pane to Brain space when withParam is missing', async () => {
      renderAt('/s/s1/d/d1/split');
      expect(await screen.findByTestId('brain-canvas')).toBeInTheDocument();
    });
  });

  describe('divider keyboard', () => {
    it('should update the divider percent via keyboard arrows', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      const sep = await screen.findByTestId('split-divider');
      expect(sep).toHaveAttribute('role', 'separator');
      sep.focus();
      const startPct = useUI.getState().splitDividerPct;
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() =>
        { expect(useUI.getState().splitDividerPct).toBeGreaterThan(startPct); },
      );
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      await userEvent.keyboard('{Home}');
      expect(useUI.getState().splitDividerPct).toBe(25);
      await userEvent.keyboard('{End}');
      expect(useUI.getState().splitDividerPct).toBe(75);
      await userEvent.keyboard(' ');
      expect(useUI.getState().splitDividerPct).toBe(50);
    });
  });

  describe('divider pointer', () => {
    it('should snap to 50% on divider double-click', async () => {
      useUI.getState().setSplitDividerPct(30);
      renderAt('/s/s1/d/d1/split?with=d2');
      const sep = await screen.findByTestId('split-divider');
      await userEvent.dblClick(sep);
      expect(useUI.getState().splitDividerPct).toBe(50);
    });

    it('should update the split percent on pointer drag with a non-zero container width', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      const sep = await screen.findByTestId('split-divider');
      (sep as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture =
        () => {};
      (sep as unknown as { hasPointerCapture: (id: number) => boolean }).hasPointerCapture =
        () => true;
      (sep as unknown as { releasePointerCapture: (id: number) => void }).releasePointerCapture =
        () => {};
      const container = sep.parentElement!;
      container.getBoundingClientRect = () =>
        ({
          left: 0,
          top: 0,
          right: 1000,
          bottom: 600,
          width: 1000,
          height: 600,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        });
      fireEvent.pointerDown(sep, { pointerId: 1, clientX: 300 });
      fireEvent.pointerMove(sep, { pointerId: 1, clientX: 600 });
      fireEvent.pointerUp(sep, { pointerId: 1, clientX: 600 });
      await waitFor(() => {
        const pct = useUI.getState().splitDividerPct;
        expect(pct).toBeGreaterThan(50);
        expect(pct).toBeLessThanOrEqual(75);
      });
    });

    it('should keep the divider operable after a pointer drag and a cancelled re-drag', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      const sep = await screen.findByTestId('split-divider');
      (sep as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture =
        () => {};
      (sep as unknown as { hasPointerCapture: (id: number) => boolean }).hasPointerCapture =
        () => true;
      (sep as unknown as { releasePointerCapture: (id: number) => void }).releasePointerCapture =
        () => {};
      fireEvent.pointerDown(sep, { pointerId: 1, clientX: 400 });
      fireEvent.pointerMove(sep, { pointerId: 1, clientX: 500 });
      fireEvent.pointerUp(sep, { pointerId: 1, clientX: 500 });
      fireEvent.pointerDown(sep, { pointerId: 1, clientX: 400 });
      fireEvent.pointerCancel(sep, { pointerId: 1, clientX: 400 });
      expect(screen.getByTestId('split-divider')).toBe(sep);
      const pct = useUI.getState().splitDividerPct;
      expect(pct).toBeGreaterThanOrEqual(25);
      expect(pct).toBeLessThanOrEqual(75);
    });
  });

  describe('on a phone', () => {
    beforeEach(() => { stubPhoneViewport(); });
    afterEach(() => { vi.restoreAllMocks(); });

    it('shows one side at a time and keeps the other mounted', async () => {
      renderAt('/s/s1/d/d1/split?with=d2');
      await waitFor(() => { expect(screen.getAllByTestId('editor-stub')).toHaveLength(2); });
      expect(screen.queryByRole('separator')).not.toBeInTheDocument();

      const left = screen.getByRole('button', { name: 'Left Doc' });
      const right = screen.getByRole('button', { name: 'Right Doc' });
      expect(left).toHaveAttribute('aria-pressed', 'true');
      const [leftEditor, rightEditor] = screen.getAllByTestId('editor-stub');
      expect(rightEditor.closest('section')).toHaveAttribute('inert');

      await userEvent.click(right);
      expect(right).toHaveAttribute('aria-pressed', 'true');
      expect(leftEditor.closest('section')).toHaveAttribute('inert');
      expect(rightEditor.closest('section')).not.toHaveAttribute('inert');
      expect(leftEditor).toBeInTheDocument();
    });

    it.each([
      ['dump', 'Brain space'],
      ['citations', 'Citations'],
      ['library', 'Library'],
    ])('names the %s side', async (target, name) => {
      await renderMediaSplit(target);
      expect(screen.getByTestId('split-side-right')).toHaveTextContent(name);
    });

    it('offers a way back to the document', async () => {
      renderAt('/s/s1/d/d1/split?with=dump');
      expect(await screen.findByRole('link', { name: 'Leave split' })).toHaveAttribute('href', '/s/s1/d/d1');
    });
  });
});
