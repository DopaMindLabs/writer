import userEvent from '@testing-library/user-event';
import { act, render, screen } from '@/test/test-utils';
import { TestMediaQueryList } from '@/test/TestMediaQueryList';
import { sampleFolders } from '@/test/notebookFolders';
import { DropdownMenu, DropdownMenuContent } from '@/components/ui/dropdown-menu';
import { FolderDestinations } from './FolderDestinations';

const item = (name: string) => screen.getByRole('menuitem', { name });

it('marks the active group and moves pages using the keyboard', async () => {
  const user = userEvent.setup();
  const movePages = vi.fn();
  render(<DropdownMenu defaultOpen><DropdownMenuContent>
    <FolderDestinations folders={sampleFolders({ movePages })} move />
  </DropdownMenuContent></DropdownMenu>);
  act(() => { item('Move to folder').focus(); });
  await user.keyboard('{ArrowRight}');
  expect(item('Bayes nets')).toHaveAttribute('aria-disabled', 'true');
  await user.click(item('No folder'));
  expect(movePages).toHaveBeenCalledWith(null);
});

it('switches the open group from the mobile menu without moving pages', async () => {
  const user = userEvent.setup();
  const folders = sampleFolders({ open: vi.fn(), movePages: vi.fn() });
  render(<DropdownMenu defaultOpen><DropdownMenuContent>
    <FolderDestinations folders={folders} />
  </DropdownMenuContent></DropdownMenu>);
  await user.click(item('Pages'));
  expect(folders.open).toHaveBeenCalledWith(undefined);
  expect(folders.movePages).not.toHaveBeenCalled();
});

it.each(['Logic', 'New folder…'])('moves selected pages to %s on a narrow screen', async (name) => {
  const user = userEvent.setup();
  const folders = sampleFolders({ movePages: vi.fn(), createAndMove: vi.fn() });
  const media = vi.spyOn(window, 'matchMedia').mockImplementation((query) => new TestMediaQueryList(query, true));
  try {
    render(<DropdownMenu defaultOpen><DropdownMenuContent>
      <FolderDestinations folders={folders} move />
    </DropdownMenuContent></DropdownMenu>);
    act(() => { item('Move to folder').focus(); });
    await user.keyboard('{ArrowRight}');
    await user.click(item(name));
    if (name === 'Logic') expect(folders.movePages).toHaveBeenCalledWith('logic');
    else expect(folders.createAndMove).toHaveBeenCalledOnce();
  } finally {
    media.mockRestore();
  }
});
