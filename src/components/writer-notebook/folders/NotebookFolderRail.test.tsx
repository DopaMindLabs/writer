import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { bayes, sampleFolders } from '@/test/notebookFolders';
import { TestMediaQueryList } from '@/test/TestMediaQueryList';
import { NotebookFolderRail } from './NotebookFolderRail';

const props = { selectedPageId: 'p3', thumbnails: () => 'Thumbnails' };

it('shows only unfiled and open groups, creates a folder and confirms removal with a count', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ create: vi.fn(), remove: vi.fn(), setRemoving: vi.fn() });
  const { rerender } = render(<NotebookFolderRail {...props} folders={folders} />);
  expect(screen.getAllByText('Thumbnails')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'New folder' }));
  expect(folders.create).toHaveBeenCalledOnce();
  rerender(<NotebookFolderRail {...props} folders={{ ...folders, draft: {}, failed: true }} />);
  expect(screen.getByRole('textbox')).toHaveFocus();
  expect(screen.getByText(/Couldn’t update this folder/)).toBeVisible();
  rerender(<NotebookFolderRail {...props} folders={{ ...folders, removing: bayes }} />);
  expect(screen.getByRole('dialog')).toHaveAccessibleDescription(/2 pages stay in this notebook/);
  await user.click(screen.getByRole('button', { name: 'Delete folder' }));
  expect(folders.remove).toHaveBeenCalledWith(bayes.id);
  expect(folders.setRemoving).toHaveBeenCalledWith(undefined);
});

it('shows a picker and just the active strip on smaller screens', async () => {
  const user = userEvent.setup();
  const media = vi.spyOn(window, 'matchMedia').mockImplementation((query) => new TestMediaQueryList(query, true));
  try {
    const folders = sampleFolders({ open: vi.fn() });
    render(<NotebookFolderRail {...props} folders={folders} />);
    expect(screen.getByText('Page 2 of 2')).toBeVisible();
    expect(screen.getAllByText('Thumbnails')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Choose folder, Bayes nets' }));
    await user.click(screen.getByRole('menuitem', { name: 'Logic' }));
    expect(folders.open).toHaveBeenCalledWith('logic');
  } finally {
    media.mockRestore();
  }
});

it('offers a new folder from Pages on mobile and can cancel the inline draft', async () => {
  const user = userEvent.setup();
  const media = vi.spyOn(window, 'matchMedia').mockImplementation((query) => new TestMediaQueryList(query, true));
  try {
    const folders = sampleFolders({ active: sampleFolders().root, create: vi.fn(), cancel: vi.fn() });
    const { rerender } = render(<NotebookFolderRail {...props} folders={folders} />);
    expect(screen.queryByText(/Page \d of/)).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Choose folder, Pages' }));
    await user.click(screen.getByRole('menuitem', { name: 'New folder…' }));
    expect(folders.create).toHaveBeenCalledOnce();
    rerender(<NotebookFolderRail {...props} folders={{ ...folders, draft: {} }} />);
    expect(screen.getByRole('textbox')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(folders.cancel).toHaveBeenCalledOnce();
    rerender(<NotebookFolderRail {...props} folders={{ ...folders, draft: { folder: bayes } }} />);
    expect(screen.getByRole('textbox')).toHaveValue(bayes.title);
  } finally {
    media.mockRestore();
  }
});

it('cancels the removal if the folder has already gone away on another device', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ removing: { id: 'old', title: 'Old' }, remove: vi.fn(), setRemoving: vi.fn() });
  render(<NotebookFolderRail {...props} folders={folders} />);
  expect(screen.getByRole('dialog')).toHaveAccessibleDescription(/This folder is empty/);
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(folders.setRemoving).toHaveBeenCalledWith(undefined);
  expect(folders.remove).not.toHaveBeenCalled();
});
