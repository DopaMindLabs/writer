import userEvent from '@testing-library/user-event';
import { sampleFolders } from '@/test/notebookFolders';
import { act, render, screen, waitFor } from '@/test/test-utils';
import { NotebookPageMenu } from './NotebookPageMenu';

const setup = () => {
  const actions = {
    onRotate: vi.fn(),
    onMoveEarlier: vi.fn(),
    onMoveLater: vi.fn(),
    onDelete: vi.fn(),
  };
  render(<NotebookPageMenu canMoveEarlier canMoveLater {...actions} />);
  return actions;
};

describe('NotebookPageMenu', () => {
  it('exposes non-drag reorder and rotation actions', async () => {
    const user = userEvent.setup();
    const actions = setup();
    await user.click(screen.getByRole('button', { name: 'Page actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Move earlier' }));
    expect(actions.onMoveEarlier).toHaveBeenCalledOnce();
  });

  it('confirms before deleting a page', async () => {
    const user = userEvent.setup();
    const actions = setup();
    await user.click(screen.getByRole('button', { name: 'Page actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete page…' }));
    expect(screen.getByRole('dialog', { name: 'Delete page?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete page' }));
    expect(actions.onDelete).toHaveBeenCalledOnce();
  });
});

it('offers recovery actions without rotation for a damaged ink page', async () => {
  const user = userEvent.setup();
  render(<NotebookPageMenu canMoveEarlier canMoveLater onMoveEarlier={vi.fn()} onMoveLater={vi.fn()} onDelete={vi.fn()} />);
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  expect(screen.queryByRole('menuitem', { name: /Rotate/ })).toBeNull();
  expect(screen.getByRole('menuitem', { name: 'Delete page…' })).toBeVisible();
});

it('waits for the photo menu to close before starting a new folder for the page', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ createAndMove: vi.fn() });
  render(<NotebookPageMenu folders={folders} canMoveEarlier canMoveLater
    onMoveEarlier={vi.fn()} onMoveLater={vi.fn()} onRotate={vi.fn()} onDelete={vi.fn()} />);
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  act(() => { screen.getByRole('menuitem', { name: 'Move to folder' }).focus(); });
  await user.keyboard('{ArrowRight}');
  expect(folders.createAndMove).not.toHaveBeenCalled();
  await user.click(screen.getByRole('menuitem', { name: 'New folder…' }));
  await waitFor(() => { expect(folders.createAndMove).toHaveBeenCalledOnce(); });
  expect(screen.queryByRole('menu')).toBeNull();
});
