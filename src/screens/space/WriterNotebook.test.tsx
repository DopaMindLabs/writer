import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { renderAtRoute, renderWithProviders, screen } from '@/test/test-utils';
import { db } from '@/db/db';
import {
  sampleSpace, sampleWriterNotebook, sampleWriterNotebookAssets, sampleWriterNotebookPage,
} from '@/test/fixtures';
import { routes } from '@/lib/routes';
import { WriterNotebookScreen } from './WriterNotebook';

vi.mock('@/components/writer-notebook/ink/NotebookInkPage', () => ({
  NotebookInkPage: () => <div>Handwriting surface</div>,
}));

const notebookRoute = '/s/:spaceId/notebooks/:notebookId';
const notebookUrl = routes.writerNotebook(sampleSpace.id, sampleWriterNotebook.id);

describe('WriterNotebookScreen', () => {
  it('renders a space-scoped notebook and its photo actions', async () => {
    await db.spaces.put(sampleSpace);
    await db.writerNotebooks.put(sampleWriterNotebook);
    renderAtRoute(<WriterNotebookScreen />, {
      path: notebookRoute, initialEntries: [notebookUrl],
    });
    expect(await screen.findByText('Field notebook')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose photos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take photo' })).toBeInTheDocument();
  });

  it('opens the saved page and its linked vector from a direct link', async () => {
    await db.spaces.put(sampleSpace);
    await db.writerNotebooks.put(sampleWriterNotebook);
    await db.writerNotebookPages.put(sampleWriterNotebookPage);
    await db.writerNotebookAssets.bulkPut([...sampleWriterNotebookAssets]);
    renderAtRoute(<WriterNotebookScreen />, {
      path: notebookRoute, initialEntries: [notebookUrl],
    });
    expect(await screen.findByRole('img', { name: 'Page 1 vector' })).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Original' })).toBeEnabled();
  });

  it('keeps the existing page on a failed insert and selects the blank page after retry', async () => {
    const user = userEvent.setup();
    await db.spaces.put(sampleSpace);
    await db.writerNotebooks.put(sampleWriterNotebook);
    await db.writerNotebookPages.put(sampleWriterNotebookPage);
    await db.writerNotebookAssets.bulkPut([...sampleWriterNotebookAssets]);
    vi.spyOn(db.writerNotebookPages, 'add').mockRejectedValueOnce(new Error('Quota'));
    renderAtRoute(<WriterNotebookScreen />, {
      path: notebookRoute, initialEntries: [notebookUrl],
    });
    const add = await screen.findByRole('button', { name: 'Blank page' });
    await user.click(add);
    expect(await screen.findByText('Couldn’t add a blank page.')).toBeVisible();
    expect(screen.getByText('Page 1 of 1')).toBeVisible();
    await user.click(add);
    expect(await screen.findByText('Handwriting surface')).toBeVisible();
    expect(screen.getByText('Page 2 of 2')).toBeVisible();
    expect(screen.queryByText('Couldn’t add a blank page.')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(await screen.findByRole('img', { name: 'Page 1 vector' })).toBeVisible();
  });

  it('returns to the requested space when the notebook belongs to another space', async () => {
    await db.spaces.put(sampleSpace);
    await db.writerNotebooks.put({ ...sampleWriterNotebook, spaceId: 's2' });
    renderWithProviders(
      <Routes>
        <Route path={notebookRoute} element={<WriterNotebookScreen />} />
        <Route path={routes.spaceWrite(sampleSpace.id)} element={<div>Requested space</div>} />
      </Routes>,
      { initialEntries: [notebookUrl] },
    );
    expect(await screen.findByText('Requested space')).toBeInTheDocument();
    expect(screen.queryByText(sampleWriterNotebook.title)).not.toBeInTheDocument();
  });

  it('redirects an incomplete link without a space or notebook to Home', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/notebooks" element={<WriterNotebookScreen />} />
        <Route path={routes.home()} element={<div>Home</div>} />
      </Routes>,
      { initialEntries: ['/notebooks'] },
    );
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });
});

it('keeps the active photo visible without thumbnails and recovers focus after deleting the last page', async () => {
  const user = userEvent.setup();
  await db.spaces.put(sampleSpace);
  await db.writerNotebooks.put(sampleWriterNotebook);
  await db.writerNotebookPages.put(sampleWriterNotebookPage);
  await db.writerNotebookAssets.bulkPut([...sampleWriterNotebookAssets]);
  renderAtRoute(<WriterNotebookScreen />, { path: notebookRoute, initialEntries: [notebookUrl] });
  const toggle = await screen.findByRole('button', { name: 'Page thumbnails', pressed: true });
  await user.click(toggle);
  expect(screen.queryByRole('navigation', { name: 'Notebook pages' })).toBeNull();
  expect(screen.getByRole('img', { name: 'Page 1 vector' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Page actions' }));
  await user.click(screen.getByRole('menuitem', { name: 'Delete page…' }));
  await user.click(screen.getByRole('button', { name: 'Delete page' }));
  expect(await screen.findByText('No pages yet')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Choose photos' })).toHaveFocus();
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await user.click(toggle);
  expect(screen.getByRole('navigation', { name: 'Notebook pages' })).toBeVisible();
});
