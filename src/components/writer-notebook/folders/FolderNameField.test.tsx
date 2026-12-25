import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { logic, sampleFolders } from '@/test/notebookFolders';
import { FolderNameField } from './FolderNameField';

it('selects the current name, prevents blank saves and accepts a replacement with Enter', async () => {
  const user = userEvent.setup();
  const submit = vi.fn();
  render(<FolderNameField folders={sampleFolders({ draft: { folder: logic }, submit })} />);
  const field = screen.getByRole('textbox', { name: 'Folder name' });
  expect(field).toHaveFocus();
  expect(field).toHaveValue('Logic');
  await user.keyboard('   {Enter}');
  expect(screen.getByRole('button', { name: 'Save folder name' })).toBeDisabled();
  expect(submit).not.toHaveBeenCalled();
  await user.clear(field);
  await user.keyboard('Proofs{Enter}');
  expect(submit).toHaveBeenCalledWith('Proofs');
});

it('cancels a new folder with Escape or the cancel button', async () => {
  const user = userEvent.setup();
  const cancel = vi.fn();
  render(<FolderNameField folders={sampleFolders({ draft: {}, cancel })} />);
  await user.keyboard('Draft{Escape}');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(cancel).toHaveBeenCalledTimes(2);
});
