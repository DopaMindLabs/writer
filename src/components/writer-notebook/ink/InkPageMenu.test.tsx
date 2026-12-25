import userEvent from '@testing-library/user-event';
import { sampleFolders } from '@/test/notebookFolders';
import { act, render, screen, waitFor } from '@/test/test-utils';
import { inkController, menuActions } from '@/test/inkController';
import { InkPageMenu } from './InkPageMenu';

it('keeps export available while read-only and hides destructive actions', async () => {
  const user = userEvent.setup();
  const actions = menuActions();
  render(<InkPageMenu api={inkController({ readOnly: true })} {...actions} />);
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  expect(screen.queryByRole('menuitem', { name: /Import|Delete|Move|Guides/ })).toBeNull();
  await user.click(screen.getByRole('menuitem', { name: 'Export handwriting (JSON)' }));
  expect(actions.saveCopy).toHaveBeenCalledWith('json');
});

it('requires confirmation before deleting the page and allows cancelling', async () => {
  const user = userEvent.setup();
  const actions = {
    canMoveEarlier: false, canMoveLater: true, moveEarlier: vi.fn(), moveLater: vi.fn(), deletePage: vi.fn(),
  };
  const api = inkController();
  render(<InkPageMenu api={api} {...menuActions()} actions={actions} />);
  const choose = async (label: string) => {
    await user.click(screen.getByRole('button', { name: 'Page actions' }));
    await user.click(screen.getByRole('menuitem', { name: label }));
  };
  await choose('Read-only');
  expect(api.setReadOnly).toHaveBeenCalledWith(true);
  await choose('Delete page…');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(actions.deletePage).not.toHaveBeenCalled();
  await choose('Delete page…');
  await user.click(screen.getByRole('button', { name: 'Delete page' }));
  expect(actions.deletePage).toHaveBeenCalledOnce();
});

it('opens guides from the page menu and returns focus to the trigger on Escape', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkPageMenu api={api} {...menuActions()} />);
  const trigger = screen.getByRole('button', { name: 'Page actions' });
  await user.click(trigger);
  await user.click(screen.getByRole('menuitem', { name: 'Guides and input…' }));
  expect(screen.getByRole('dialog', { name: 'Guides' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Ruled' }));
  expect(api.setGuide).toHaveBeenCalledWith('ruled');
  await user.keyboard('{Escape}');
  await waitFor(() => { expect(trigger).toHaveFocus(); });
  expect(screen.queryByRole('dialog', { name: 'Guides' })).toBeNull();
});

it('can file handwriting in a new folder from the nested page menu', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ createAndMove: vi.fn() });
  const actions = {
    folders, canMoveEarlier: true, canMoveLater: false, moveEarlier: vi.fn(), moveLater: vi.fn(), deletePage: vi.fn(),
  };
  render(<InkPageMenu api={inkController()} {...menuActions()} actions={actions} />);
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  act(() => { screen.getByRole('menuitem', { name: 'Move to folder' }).focus(); });
  await user.keyboard('{ArrowRight}{End}{Enter}');
  await waitFor(() => { expect(folders.createAndMove).toHaveBeenCalledOnce(); });
  expect(screen.queryByRole('menu')).toBeNull();
});
