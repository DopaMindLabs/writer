import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import { sampleFolders } from '@/test/notebookFolders';
import { NotebookPageThumbnail } from '@/components/writer-notebook/NotebookPageThumbnail';
import { NotebookFolderRow } from './NotebookFolderRow';
import { PageDragContext } from './PageDragContext';

it('keeps the selection together and cancels a drag with Escape', async () => {
  const folders = sampleFolders({ picked: ['p2', 'p3'], movePages: vi.fn() });
  render(<PageDragContext folders={folders}>
    <NotebookPageThumbnail dragId="p2" pageNumber={1} selected picked onSelect={vi.fn()} />
  </PageDragContext>);
  const handle = screen.getByRole('button', { name: 'Page 1' });
  fireEvent.mouseDown(handle, { clientX: 10, clientY: 10, button: 0 });
  fireEvent.mouseMove(document, { clientX: 30, clientY: 10 });
  expect(await screen.findByText('2 pages')).toBeVisible();
  fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });
  await waitFor(() => { expect(screen.queryByText('2 pages')).toBeNull(); });
  expect(folders.movePages).not.toHaveBeenCalled();
});

it.each([
  { target: 'Exam revision', index: 2, expected: 'revision' },
  { target: 'Pages', index: 3, expected: null },
  { target: 'outside a drop zone', index: -1, expected: undefined },
])('only moves the grabbed page when dropping outside a selection on $target', async ({ index, expected }) => {
  const folders = sampleFolders({ picked: ['p4', 'p5'], movePages: vi.fn() });
  const bounds = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
  try {
    render(<PageDragContext folders={folders}>
      <NotebookPageThumbnail dragId="p2" pageNumber={1} selected onSelect={vi.fn()} />
      {index >= 0 && <NotebookFolderRow folders={folders} group={folders.groups[index]}>Target</NotebookFolderRow>}
    </PageDragContext>);
    const handle = screen.getByRole('button', { name: 'Page 1' });
    fireEvent.mouseDown(handle, { clientX: 10, clientY: 10, button: 0 });
    fireEvent.mouseMove(document, { clientX: 30, clientY: 10 });
    expect(await screen.findByText('1 page')).toBeVisible();
    fireEvent.mouseMove(document, { clientX: 60, clientY: 20 });
    fireEvent.mouseUp(document, { clientX: 60, clientY: 20 });
    await waitFor(() => { expect(screen.queryByText('1 page')).toBeNull(); });
    if (expected === undefined) expect(folders.movePages).not.toHaveBeenCalled();
    else expect(folders.movePages).toHaveBeenCalledWith(expected, ['p2']);
  } finally {
    bounds.mockRestore();
  }
});
