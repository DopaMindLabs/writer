import { Route, Routes } from 'react-router-dom';
import { renderAtRoute, renderWithProviders, screen } from '@/shared/testing/test-utils';
import { db } from '@/core/database/db';
import {
  sampleSpace, sampleWriterNotebook, sampleWriterNotebookAssets, sampleWriterNotebookPage,
} from '@/shared/testing/fixtures/fixtures';
import { routes } from '@/app/routes/routes';
import { WriterNotebookScreen } from './WriterNotebookScreen';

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
