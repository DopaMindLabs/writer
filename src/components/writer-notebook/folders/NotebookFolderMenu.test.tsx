import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { bayes, logic, revision, sampleFolders } from '@/test/notebookFolders';
import { NotebookFolderMenu } from './NotebookFolderMenu';

const item = (name: string) => screen.getByRole('menuitem', { name });
it('adds a blank page directly and supports every folder command from the menu', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ addPage: vi.fn(), rename: vi.fn(), reorder: vi.fn(), setRemoving: vi.fn() });
  render(<NotebookFolderMenu folders={folders} folder={bayes} />);
  await user.click(screen.getByRole('button', { name: 'New page in Bayes nets' }));
  const trigger = screen.getByRole('button', { name: 'Options for Bayes nets folder' });
  for (const command of ['New page', 'Rename', 'Move up', 'Move down', 'Delete folder…']) {
    await user.click(trigger);
    await user.click(item(command));
  }
  expect(folders.addPage).toHaveBeenCalledTimes(2);
  expect(folders.addPage).toHaveBeenCalledWith('bayes');
  expect(folders.rename).toHaveBeenCalledWith(bayes);
  expect(folders.reorder).toHaveBeenCalledWith('bayes', -1);
  expect(folders.reorder).toHaveBeenCalledWith('bayes', 1);
  expect(folders.setRemoving).toHaveBeenCalledWith(bayes);
});

it.each([[logic, 'Move up'], [revision, 'Move down']] as const)('disables the limit and boundary actions in %o', async (folder, action) => {
  const user = userEvent.setup();
  render(<NotebookFolderMenu folders={sampleFolders({ disableAdd: true })} folder={folder} />);
  expect(screen.getByRole('button', { name: /New page in/ })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: /Options/ }));
  expect(item('New page')).toHaveAttribute('aria-disabled', 'true');
  expect(item(action)).toHaveAttribute('aria-disabled', 'true');
});
