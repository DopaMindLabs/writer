// Mock only the pdfjs adapter seam; the surface imports the media facade
// transitively.
const { getDocument } = vi.hoisted(() => ({ getDocument: vi.fn() }));
vi.mock('react-pdf', () => ({
  pdfjs: { getDocument, GlobalWorkerOptions: { workerSrc: '' } },
}));

import { act, renderAtRoute, waitFor } from '@/shared/testing/test-utils';
import { db } from '@/core/database/db';
import { PDF_MIME } from '@/features/media-library/files';
import { sampleSpace, seedBasicSpace } from '@/shared/testing/fixtures/fixtures';
import { useUI } from '@/core/state/ui';
import type { MediaItem } from '@/core/database/schema';
import { MediaLibraryScreen } from './MediaLibraryScreen';

const sampleMedia: MediaItem = {
  id: 'm1',
  spaceId: 's1',
  name: 'seeded.pdf',
  mime: PDF_MIME,
  size: 2048,
  pageCount: 4,
  blob: new Blob(['%PDF'], { type: PDF_MIME }),
  createdAt: 1,
  updatedAt: 1,
};

const renderScreen = () =>
  renderAtRoute(<MediaLibraryScreen />, {
    path: '/s/:spaceId/library',
    initialEntries: ['/s/s1/library'],
  });

describe('MediaLibraryScreen', () => {
  it('renders the empty library for a space with no media', async () => {
    await db.spaces.put(sampleSpace);
    const { findByTestId } = renderScreen();
    expect(await findByTestId('media-library-empty')).toBeInTheDocument();
  });

  it('renders a row for a seeded media item', async () => {
    await db.spaces.put(sampleSpace);
    await db.media.put(sampleMedia);
    const { findByTestId } = renderScreen();
    await waitFor(async () => {
      expect(await findByTestId('media-row-m1')).toHaveTextContent('seeded.pdf');
    });
  });

  it('redirects home when spaceId is missing', () => {
    const { queryByTestId } = renderAtRoute(<MediaLibraryScreen />, {
      path: '/library',
      initialEntries: ['/library'],
    });
    expect(queryByTestId('catch-all')).toBeInTheDocument();
  });

  it('renders the docs sidebar so the user can navigate back to a doc', async () => {
    await seedBasicSpace();
    act(() => {
      useUI.getState().setCurrentDocId('d1');
    });
    const { findByRole } = renderScreen();
    const docLink = await findByRole('link', { name: /sample doc/i });
    expect(docLink).toHaveAttribute('href', '/s/s1/d/d1');
  });

  it('keeps the focus toggle in the topbar', async () => {
    await db.spaces.put(sampleSpace);
    const { findByTestId, getByTestId } = renderScreen();
    const topbar = await findByTestId('topbar');
    expect(topbar.contains(getByTestId('pdf-focus-toggle'))).toBe(true);
  });

  it('folds the rails away in focus mode, keeping the toggle reversible', async () => {
    await seedBasicSpace();
    act(() => {
      useUI.getState().setCurrentDocId('d1');
    });
    const { findByTestId, queryByRole } = renderAtRoute(<MediaLibraryScreen />, {
      path: '/s/:spaceId/library',
      initialEntries: ['/s/s1/library?focus=1'],
    });
    expect(await findByTestId('media-library-screen')).toBeInTheDocument();
    expect(await findByTestId('pdf-focus-toggle')).toBeInTheDocument();
    // The doc sidebar (asserted present in the unfocused test above) is folded.
    expect(queryByRole('link', { name: /sample doc/i })).not.toBeInTheDocument();
  });
});
