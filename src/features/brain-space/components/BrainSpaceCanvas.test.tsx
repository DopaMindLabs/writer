import userEvent from '@testing-library/user-event';
import { fireEvent } from '@testing-library/react';
import { act, renderWithProviders, screen, waitFor } from '@/shared/testing/test-utils';
import { db } from '@/core/database/db';
import type { Note } from '@/core/database/schema';
import {
  seedBrainSpaceCanvas,
  sampleMetadata,
  sampleNote,
  sampleSpace,
} from '@/shared/testing/fixtures/fixtures';
import { useUI } from '@/core/state/ui';
import { BrainSpaceCanvas } from './BrainSpaceCanvas';

// addNote() is fire-and-forget: it writes to Dexie, calls focusNote(), and the
// live query then renders the note. Waiting for a rendered note guarantees those
// state updates commit inside act() rather than after the test body returns.
const waitForNoteRendered = async (): Promise<void> => {
  // Wrap waitFor inside an async act() so the boundary stays open continuously
  // across polls: the trailing focusNote()/live-query renders then commit inside
  // act() instead of in an inter-poll gap or after the test body returns.
  await act(async () => {
    // Generous timeout: creating a note now also resolves the current principal
    // (a db.meta read), which under a fully parallel suite run can push the
    // write past waitFor's default 1s.
    await waitFor(
      () => {
        expect(
          document.querySelector('[data-testid^="brain-note-"]'),
        ).not.toBeNull();
      },
      { timeout: 4000 },
    );
  });
};

/** Wait until the clicked note lands in Dexie and return the stored rows. */
const waitForStoredNote = async (): Promise<Note[]> => {
  await act(async () => {
    await waitFor(
      async () => {
        expect(await db.notes.count()).toBeGreaterThan(0);
      },
      { timeout: 4000 },
    );
  });
  return db.notes.toArray();
};

describe('BrainSpaceCanvas', () => {
  describe('rendering', () => {
    it('should render the canvas root with the toolbar', async () => {
      await db.spaces.put(sampleSpace);
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      expect(await screen.findByTestId('brain-canvas')).toBeInTheDocument();
      expect(screen.getByTestId('brain-canvas-toolbar')).toBeInTheDocument();
    });

    it('should render seeded notes via their per-note testids', async () => {
      await seedBrainSpaceCanvas();
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      expect(await screen.findByTestId('brain-note-n1')).toHaveTextContent(
        'Hello',
      );
      expect(screen.getByTestId('brain-note-n2')).toHaveTextContent('Hello');
    });

    it('should render the empty-state hint when no notes exist', async () => {
      await db.spaces.put(sampleSpace);
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const empty = await screen.findByTestId('brain-canvas-empty');
      expect(empty).toHaveTextContent(/start dumping/i);
    });

    it('grows the scrollable content to reach a far-off note', async () => {
      await db.spaces.put(sampleSpace);
      await db.notes.put({
        ...sampleNote,
        id: 'far',
        l: 2000,
        t: 1500,
        w: 184,
        h: 80,
      });
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      await screen.findByTestId('brain-note-far');
      const content = screen.getByTestId('brain-canvas-content');
      expect(content.style.width).toBe('2384px');
      expect(content.style.height).toBe('1780px');
    });

    it('should render one toolbar button per noteKind on the space template', async () => {
      await db.spaces.put({ ...sampleSpace, template: 'fiction' });
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      expect(
        await screen.findByTestId('brain-canvas-tool-note'),
      ).toHaveTextContent(/\+ thought/i);
      expect(screen.getByTestId('brain-canvas-tool-char')).toHaveTextContent(
        /\+ person/i,
      );
      expect(screen.getByTestId('brain-canvas-tool-place')).toHaveTextContent(
        /\+ place/i,
      );
      expect(screen.getByTestId('brain-canvas-tool-lore')).toHaveTextContent(
        /\+ lore/i,
      );
      expect(screen.getByTestId('brain-canvas-tool-image')).toHaveTextContent(
        /\+ image/i,
      );
    });
  });

  describe('add-note toolbar', () => {
    it('should add a new note to Dexie when a kind button is clicked', async () => {
      await db.spaces.put(sampleSpace);
      const user = userEvent.setup();
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const button = await screen.findByTestId('brain-canvas-tool-blank');
      expect(button).toHaveTextContent(/\+ blank/i);
      // The Dexie read spans several ticks during which the mount-time notes
      // live query resolves and re-renders the canvas; wrap it in act().
      await act(async () => {
        expect(await db.notes.count()).toBe(0);
      });
      await user.click(button);
      // Wait for the write to land before waiting on the render: creating a
      // note resolves the current principal and journals an encrypted
      // operation frame, so under a fully parallel suite run the write itself
      // can take longer than a render wait should have to budget for. Once the
      // row exists, the render is only a live-query tick away.
      await waitForStoredNote();
      await waitForNoteRendered();
      expect(await db.notes.count()).toBe(1);
    });

    it('places the new note at the canvas origin when not scrolled', async () => {
      await db.spaces.put(sampleSpace);
      const user = userEvent.setup();
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const button = await screen.findByTestId('brain-canvas-tool-blank');
      await user.click(button);
      // Placement is a database assertion; rendering is covered by the
      // add-to-Dexie test above. Waiting on the row keeps this independent of
      // live-query re-render timing between tests in this file.
      const [note] = await waitForStoredNote();
      expect(note.l).toBe(24);
      expect(note.t).toBe(24);
    });

    it('anchors the new note to the visible viewport when scrolled away from the origin', async () => {
      await db.spaces.put(sampleSpace);
      const user = userEvent.setup();
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const scroll = await screen.findByTestId('brain-canvas-scroll');
      scroll.scrollLeft = 1800;
      scroll.scrollTop = 1300;
      const button = await screen.findByTestId('brain-canvas-tool-blank');
      await user.click(button);
      const [note] = await waitForStoredNote();
      expect(note.l).toBe(1824);
      expect(note.t).toBe(1324);
    });
  });

  describe('connection creation', () => {
    it('should create a connection in Dexie when two different notes are shift-clicked', async () => {
      await db.spaces.put(sampleSpace);
      await db.notes.bulkPut([
        { ...sampleNote, id: 'n1', body: 'first' },
        { ...sampleNote, id: 'n2', body: 'second', l: 240, t: 120 },
      ]);
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const note1 = await screen.findByTestId('brain-note-n1');
      const note2 = await screen.findByTestId('brain-note-n2');
      fireEvent.pointerDown(note1, {
        button: 0,
        shiftKey: true,
        pointerId: 1,
      });
      expect(
        await screen.findByTestId('brain-canvas-pending-hint'),
      ).toHaveTextContent(/shift-click another note to connect/i);
      fireEvent.pointerDown(note2, {
        button: 0,
        shiftKey: true,
        pointerId: 2,
      });
      await waitFor(async () => {
        const conns = await db.connections.toArray();
        expect(conns).toHaveLength(1);
        expect(conns[0].fromNoteId).toBe('n1');
        expect(conns[0].toNoteId).toBe('n2');
      });
    });

    it('should cancel the pending connection without creating one when the same note is shift-clicked twice', async () => {
      await db.spaces.put(sampleSpace);
      await db.notes.put({ ...sampleNote, id: 'n1', body: 'only' });
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      const note = await screen.findByTestId('brain-note-n1');
      fireEvent.pointerDown(note, {
        button: 0,
        shiftKey: true,
        pointerId: 1,
      });
      expect(
        await screen.findByTestId('brain-canvas-pending-hint'),
      ).toBeInTheDocument();
      fireEvent.pointerDown(note, {
        button: 0,
        shiftKey: true,
        pointerId: 2,
      });
      await waitFor(() =>
        expect(
          screen.queryByTestId('brain-canvas-pending-hint'),
        ).not.toBeInTheDocument(),
      );
      expect(await db.connections.count()).toBe(0);
    });

    it('should skip orphaned connections while still rendering valid ones', async () => {
      await db.spaces.put(sampleSpace);
      await db.notes.put({ ...sampleNote, id: 'n1', body: 'present' });
      await db.notes.put({ ...sampleNote, id: 'n2', body: 'also present' });
      // One valid connection (both endpoints exist) and one orphan (endpoint
      // missing). Seeding the valid one is the positive baseline: asserting an
      // empty <g> alone would also pass if connection rendering were broken
      // entirely, so we assert exactly the valid connection survives.
      await db.connections.put({
        ...sampleMetadata(),
        id: 'c-valid',
        spaceId: 's1',
        fromNoteId: 'n1',
        toNoteId: 'n2',
        createdAt: 0,
      });
      await db.connections.put({
        ...sampleMetadata(),
        id: 'c-orphan',
        spaceId: 's1',
        fromNoteId: 'n1',
        toNoteId: 'missing-note',
        createdAt: 0,
      });
      const { container } = renderWithProviders(
        <BrainSpaceCanvas spaceId="s1" />,
      );
      await screen.findByTestId('brain-note-n1');
      await screen.findByTestId('brain-note-n2');
      // Connections come from a separate live query that starts empty, so the
      // notes resolving above does not imply c-valid has rendered yet. Wait for
      // the rendered connection before counting, or this races on slow runners.
      await waitFor(() => {
        const g = container.querySelector('svg g');
        expect(g).not.toBeNull();
        // The valid connection renders one root <g>; the orphan is skipped.
        expect(g?.children.length).toBe(1);
      });
    });
  });

  describe('background pointerdown', () => {
    it('should clear focusedNoteId and any pending-from selection', async () => {
      await db.spaces.put(sampleSpace);
      await db.notes.put({ ...sampleNote, id: 'n1', body: 'one' });
      useUI.getState().focusNote('n1');
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      await screen.findByTestId('brain-note-n1');
      const canvas = screen.getByTestId('brain-canvas');
      fireEvent.pointerDown(canvas, { target: canvas, button: 0 });
      expect(useUI.getState().focusedNoteId).toBeNull();
    });
  });

  describe('snapshot', () => {
    it('should match the snapshot across all variants', async () => {
      await seedBrainSpaceCanvas();
      const { container } = renderWithProviders(
        <BrainSpaceCanvas spaceId="s1" />,
      );
      await screen.findByTestId('brain-note-n1');
      await screen.findByTestId('brain-note-n2');
      expect(container).toMatchSnapshot();
    });
  });
});
