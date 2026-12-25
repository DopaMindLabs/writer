import userEvent from '@testing-library/user-event';
import { FileDownloadContext } from '@/lib/fileDownloadContext';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { NotebookInkPage } from './NotebookInkPage';
import { useInkSession } from './useInkSession';
import { sampleMetadata } from '@/test/fixtures';

vi.mock('./useInkSession', () => ({ useInkSession: vi.fn() }));

vi.mock('@dopamindlabs/writer-paper/export', async (importOriginal) => ({
  ...await importOriginal<typeof import('@dopamindlabs/writer-paper/export')>(),
  exportPNG: vi.fn().mockRejectedValue(new Error('Canvas unavailable')),
}));

const page = { ...sampleMetadata('s1'), id: 'p', spaceId: 's1', notebookId: 'n', order: 0,
  createdAt: 1, updatedAt: 1, kind: 'ink' as const, guide: 'off' as const };

it('keeps the active drawing available to export when saving fails', async () => {
  const user = userEvent.setup();
  const retry = vi.fn();
  const api = inkController();
  vi.mocked(useInkSession).mockReturnValue({
    node: { current: null }, api, status: 'failed', failed: false, blocked: undefined,
    queue: { retry, add: vi.fn(), pending: () => true },
  });
  render(<NotebookInkPage page={page} assets={[]} toolSlot={document.body} />);
  expect(screen.getByRole('alert')).toHaveTextContent('export your handwriting as JSON');
  expect(screen.getByRole('button', { name: 'Page actions' })).toBeEnabled();
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledOnce();
});

const setup = () => {
  const api = inkController();
  const user = userEvent.setup();
  const download = vi.fn<(blob: Blob, filename: string) => void>();
  const add = vi.fn();
  vi.mocked(useInkSession).mockReturnValue({
    node: { current: null }, api, status: 'saved', failed: false, blocked: undefined,
    queue: { retry: vi.fn(), add, pending: () => false },
  });
  render(<FileDownloadContext.Provider value={download}>
    <NotebookInkPage page={page} assets={[]} toolSlot={document.body} compact />
  </FileDownloadContext.Provider>);
  const choose = async (label: string) => {
    await user.click(screen.getByRole('button', { name: 'Page actions' }));
    await user.click(screen.getByRole('menuitem', { name: label }));
  };
  const upload = (value: unknown) => {
    const file = new Blob([JSON.stringify(value)], { type: 'application/json' });
    fireEvent.change(screen.getByTestId('ink-import'), { target: { files: [file] } });
  };
  return { api, add, user, choose, download, upload };
};

it('opens a narrow pane with the full floating palette immediately available', () => {
  setup();
  expect(screen.getByRole('toolbar', { name: 'Writing tools' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Highlighter, yellow' })).toBeVisible();
});

it('exports the current handwriting and reports a rendering failure without downloading a broken image', async () => {
  const { choose, api, download, user } = setup();
  await choose('Export handwriting (JSON)');
  expect(download).toHaveBeenCalledWith(expect.objectContaining({ type: 'application/json' }), 'paper-page.json');
  expect(JSON.parse(await download.mock.calls[0][0].text())).toEqual(api.getDocument());
  await choose('Export as SVG');
  await waitFor(() => { expect(download).toHaveBeenCalledWith(expect.any(Blob), 'paper-page.svg'); });
  expect(await download.mock.calls[1][0].text()).toContain('<svg');
  await choose('Export as PNG');
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t export this page');
  await user.click(screen.getByRole('button', { name: /Dismiss/ }));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(download).toHaveBeenCalledTimes(2);
});

it('rejects invalid files and only saves the replacement after confirmation', async () => {
  const { api, add, user, choose, upload } = setup();
  const doc = api.getDocument();
  const replacement = { ...doc, guide: 'grid', strokes: [{ ...doc.strokes[0], id: 'copy' }] };
  await choose('Import handwriting (JSON)…');
  upload({});
  expect(await screen.findByRole('alert')).toHaveTextContent('Choose a valid Paper JSON file');
  upload(replacement);
  await user.click(await screen.findByRole('button', { name: 'Cancel' }));
  expect(api.loadDocument).not.toHaveBeenCalled();
  expect(add).not.toHaveBeenCalled();
  upload(replacement);
  await user.click(await screen.findByRole('button', { name: 'Replace handwriting' }));
  expect(api.loadDocument).toHaveBeenCalledWith(replacement);
  expect(add).toHaveBeenCalledWith({ remove: ['dot'], put: replacement.strokes, guide: 'grid' });
  expect(screen.queryByRole('alert')).toBeNull();
});

it('preserves the original drawing if editing is locked during import', async () => {
  const { api, add, user, upload } = setup();
  upload({ ...api.getDocument(), guide: 'ruled' });
  const button = await screen.findByRole('button', { name: 'Replace handwriting' });
  const locked = { ...api.getState(), readOnly: true };
  vi.spyOn(api, 'getState').mockReturnValue(locked);
  await user.click(button);
  expect(api.loadDocument).not.toHaveBeenCalled();
  expect(add).not.toHaveBeenCalled();
});

it('keeps page management available when opening the handwriting fails', async () => {
  const user = userEvent.setup();
  const actions = {
    canMoveEarlier: true, canMoveLater: false, moveEarlier: vi.fn(), moveLater: vi.fn(), deletePage: vi.fn(),
  };
  vi.mocked(useInkSession).mockReturnValue({
    node: { current: null }, api: undefined, status: 'saved', failed: true, blocked: undefined,
    queue: { retry: vi.fn(), add: vi.fn(), pending: () => false },
  });
  render(<NotebookInkPage page={page} assets={[]} toolSlot={document.body} actions={actions} />);
  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t open the handwriting');
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  expect(screen.getByRole('menuitem', { name: 'Delete page…' })).toBeEnabled();
  expect(screen.queryByRole('menuitem', { name: /Rotate/ })).toBeNull();
});
