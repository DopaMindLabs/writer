import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createPaper, PaperError, type PaperEvents } from '@dopamindlabs/writer-paper';
import { act, fireEvent, render, screen, waitFor } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { sampleMetadata, sampleWriterNotebook } from '@/test/fixtures';
import { db } from '@/db/db';
import { exchangeColours } from '@/theme/inkTokens';
import * as store from '@/lib/writerNotebookIntegration/inkStore';
import { NotebookInkPage } from './NotebookInkPage';

vi.mock('@dopamindlabs/writer-paper', async (importOriginal) => ({
  ...await importOriginal<typeof import('@dopamindlabs/writer-paper')>(),
  createPaper: vi.fn(),
}));

const page: store.WriterInkPage = {
  ...sampleMetadata(), spaceId: 's1', notebookId: sampleWriterNotebook.id, id: 'notes',
  order: 0, createdAt: 1, updatedAt: 1, kind: 'ink', guide: 'off',
};
const viewKey = 'writer-ink-view:s1:notes';
const view = { x: 65, y: -84, zoom: 2 };

// Simulate Paper's event boundary. The router, notebook store and saving queue
// are real so navigation must wait for the same transaction as the editor.
const mount = async () => {
  await db.writerNotebooks.put(sampleWriterNotebook);
  await db.writerNotebookPages.put(page);
  const api = inkController();
  const events = new EventTarget();
  const on = <K extends keyof PaperEvents>(name: K, callback: (event: PaperEvents[K]) => void) => {
    const receive = (event: Event) => { callback((event as CustomEvent<PaperEvents[K]>).detail); };
    events.addEventListener(name, receive);
    return () => { events.removeEventListener(name, receive); };
  };
  vi.mocked(createPaper).mockImplementation(({ container, label }) => {
    container.setAttribute('aria-label', label);
    container.setAttribute('role', 'region');
    return { ...api, on };
  });
  const router = createMemoryRouter([
    { path: '/', element: <NotebookInkPage page={page} assets={[]} toolSlot={null} statusSlot={document.body} /> },
    { path: '/next', element: <div>Next notebook</div> },
  ]);
  const result = render(<RouterProvider router={router} />);
  const emit = <K extends keyof PaperEvents>(name: K, detail: PaperEvents[K]) => {
    act(() => { events.dispatchEvent(new CustomEvent(name, { detail })); });
  };
  const write = () => { emit('change', { origin: 'edit', changes: { put: api.getDocument().strokes, remove: [] } }); };
  const leave = async () => { await act(async () => { await router.navigate('/next'); }); };
  return { api, emit, write, leave, unmount: result.unmount };
};

beforeEach(() => {
  const tokens = { ...exchangeColours, rule: '#ddd', paper: '#fff' };
  const style = document.createElement('style');
  style.textContent = ':root {' + Object.entries(tokens).map(([k, v]) => '--' + k + ': ' + v).join(';') + '}';
  document.head.appendChild(style);
  return () => { style.remove(); };
});

it('restores a page-local view and applies live changes without adding an edit to the queue', async () => {
  localStorage.setItem(viewKey, JSON.stringify(view));
  const { api, emit, unmount } = await mount();
  await screen.findByText('Saved');
  expect(api.loadDocument).toHaveBeenCalledWith({ version: 1, guide: 'off', strokes: [] }, view);
  expect(api.setDisplayPalette).toHaveBeenCalledWith(expect.objectContaining({ rule: '#dddddd' }));
  await waitFor(() => { expect(api.applyExternal).toHaveBeenCalledWith({ put: [], remove: ['dot'] }); });
  const next = { ...view, zoom: 3 };
  emit('viewport', next);
  expect(localStorage.getItem(viewKey)).toBe(JSON.stringify(next));
  expect(await db.writerNotebookAssets.count()).toBe(0);
  emit('error', new PaperError('RENDER_FAILED', 'Canvas unavailable'));
  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t open the handwriting');
  unmount();
  expect(api.destroy).toHaveBeenCalledOnce();
});

it('protects the pending stroke and continues navigation when the write completes', async () => {
  let finish: () => void = () => {};
  const wait = new Promise<void>((resolve) => { finish = resolve; });
  vi.spyOn(store, 'saveInk').mockReturnValueOnce(wait);
  const { write, leave } = await mount();
  await screen.findByText('Saved');
  write();
  await leave();
  expect(screen.getByText('Saving…')).toBeVisible();
  expect(screen.queryByText('Next notebook')).toBeNull();
  const unload = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
  await act(async () => { finish(); await wait; });
  expect(await screen.findByText('Next notebook')).toBeVisible();
});

it('allows retry without dropping the pending stroke after a failed save', async () => {
  vi.spyOn(store, 'saveInk').mockRejectedValueOnce(new Error('Quota'));
  const { write, leave } = await mount();
  await screen.findByText('Saved');
  write();
  await screen.findByRole('alert');
  await leave();
  fireEvent.click(await screen.findByRole('button', { name: 'Stay here' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('Saved');
  await leave();
  expect(await screen.findByText('Next notebook')).toBeVisible();
  expect((await store.loadInk(page)).strokes.map(({ id }) => id)).toEqual(['dot']);
});

it('discards unsaved edits only when confirmed, even if a stored view is malformed', async () => {
  localStorage.setItem(viewKey, '{');
  vi.spyOn(store, 'saveInk').mockRejectedValueOnce(new Error('Quota'));
  const { api, write, leave } = await mount();
  await screen.findByText('Saved');
  expect(api.loadDocument).toHaveBeenCalledWith(expect.objectContaining({ guide: 'off' }), undefined);
  write();
  await screen.findByRole('alert');
  await leave();
  fireEvent.click(await screen.findByRole('button', { name: 'Leave page' }));
  expect(await screen.findByText('Next notebook')).toBeVisible();
  expect((await store.loadInk(page)).strokes).toHaveLength(0);
});

it('keeps damaged pages read-only', async () => {
  vi.spyOn(store, 'loadInk').mockRejectedValueOnce(new Error('Unreadable stroke'));
  const { api } = await mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t open the handwriting');
  expect(api.setReadOnly).not.toHaveBeenCalledWith(false);
});

it('tracks pen contact through cancellation and release', async () => {
  localStorage.setItem(viewKey, JSON.stringify({ ...view, zoom: -3 }));
  const { api } = await mount();
  await screen.findByText('Saved');
  expect(api.loadDocument).toHaveBeenCalledWith(expect.objectContaining({ guide: 'off' }), undefined);
  const node = screen.getByRole('region', { name: 'Paper page' });
  fireEvent.pointerDown(node, { pointerType: 'pen' });
  expect(screen.getByText(/touches ignored/)).toBeVisible();
  fireEvent.pointerCancel(node, { pointerType: 'pen' });
  expect(screen.queryByText(/touches ignored/)).toBeNull();
  fireEvent.pointerDown(node, { pointerType: 'pen' });
  fireEvent.pointerUp(node, { pointerType: 'pen' });
  expect(screen.queryByText(/touches ignored/)).toBeNull();
  fireEvent.lostPointerCapture(node);
});
