import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { bayes, sampleFolders } from '@/test/notebookFolders';
import { NotebookFolderRow } from './NotebookFolderRow';

it('expands, collapses and renames a group without hiding unfiled pages', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ open: vi.fn(), rename: vi.fn() });
  render(<>
    <NotebookFolderRow folders={folders} group={folders.active}>Inside</NotebookFolderRow>
    <NotebookFolderRow folders={folders} group={folders.groups[0]}>Closed</NotebookFolderRow>
    <NotebookFolderRow folders={folders} group={folders.root}>Unfiled</NotebookFolderRow>
  </>);
  expect(screen.getByText('Inside')).toBeVisible();
  expect(screen.getByText('Unfiled')).toBeVisible();
  expect(screen.queryByText('Closed')).toBeNull();
  const open = screen.getByRole('button', { name: 'Bayes nets', expanded: true });
  await user.click(screen.getByRole('button', { name: 'Logic', expanded: false }));
  expect(folders.open).toHaveBeenCalledWith('logic');
  await user.click(open);
  expect(folders.open).toHaveBeenCalledWith(undefined);
  await user.click(screen.getByRole('button', { name: /Pages\s*2/ }));
  expect(folders.open).toHaveBeenLastCalledWith();
  await user.dblClick(open);
  expect(folders.rename).toHaveBeenCalledWith(bayes);
});

it('turns the row into an inline text field while renaming', () => {
  const folders = sampleFolders({ draft: { folder: bayes } });
  render(<NotebookFolderRow folders={folders} group={folders.active}>Pages</NotebookFolderRow>);
  expect(screen.getByRole('textbox')).toHaveValue('Bayes nets');
});
