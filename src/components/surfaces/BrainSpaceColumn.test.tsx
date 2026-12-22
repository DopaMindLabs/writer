import userEvent from '@testing-library/user-event';
import { db } from '@/db/db';
import { NoteKind, type Note } from '@/db/schema';
import { useUI } from '@/store/ui';
import { sampleNote, sampleSpace } from '@/test/fixtures';
import { act, renderWithProviders, screen, waitFor, within } from '@/test/test-utils';
import { stubPhoneViewport } from '@/test/viewport';
import { BrainSpaceAddButton } from './BrainSpaceAddButton';
import { BrainSpaceCanvas } from './BrainSpaceCanvas';

const older: Note = { ...sampleNote, id: 'n1', title: 'Mira', body: 'Bell-keeper', createdAt: 1 };
const newer: Note = { ...sampleNote, id: 'n2', title: undefined, body: 'Three, not seven', createdAt: 2 };

describe('Brain space on a phone', () => {
  beforeEach(async () => {
    stubPhoneViewport();
    act(() => { useUI.getState().closeDetail(); });
    await db.spaces.put(sampleSpace);
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it('lists notes newest first, with no canvas', async () => {
    await db.notes.bulkPut([older, newer]);
    renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
    await screen.findByTestId('brain-card-n1');
    const cards = screen.getAllByRole('listitem');
    expect(cards[0]).toHaveTextContent('Three, not seven');
    expect(cards[1]).toHaveTextContent('Mira');
    expect(screen.queryByTestId('brain-canvas-toolbar')).not.toBeInTheDocument();
  });

  it('opens a note for editing from its card', async () => {
    await db.notes.put(older);
    renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
    await userEvent.click(await screen.findByTestId('brain-card-n1'));
    expect(await screen.findByTestId('brain-detail-drawer-body')).toHaveValue('Bell-keeper');
  });

  it('adds a note and opens it straight away', async () => {
    renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
    expect(await screen.findByText('Tap Add to begin.')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('brain-add'));
    const sheet = await screen.findByTestId('brain-add-sheet');
    await userEvent.click(within(sheet).getAllByRole('listitem')[0].querySelector('button') as HTMLButtonElement);
    expect(await screen.findByTestId('brain-detail-drawer', {}, { timeout: 4000 })).toBeInTheDocument();
    await waitFor(async () => { expect(await db.notes.count()).toBe(1); });
  });

  describe('snapshot', () => {
    it('should match the column', async () => {
      await db.notes.bulkPut([older, newer]);
      renderWithProviders(<BrainSpaceCanvas spaceId="s1" />);
      await screen.findByTestId('brain-card-n1');
      expect(screen.getByTestId('brain-column')).toMatchSnapshot();
    });
  });
});

describe('BrainSpaceAddButton', () => {
  it('asks which card when a space has several types', async () => {
    const onAdd = vi.fn();
    renderWithProviders(
      <BrainSpaceAddButton kinds={[NoteKind.Blank, NoteKind.Question]} onAdd={onAdd} />,
    );
    await userEvent.click(screen.getByTestId('brain-add'));
    expect(onAdd).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId(`brain-add-${NoteKind.Question}`));
    expect(onAdd).toHaveBeenCalledWith(NoteKind.Question);
    expect(screen.queryByTestId('brain-add-sheet')).not.toBeInTheDocument();
  });
});
