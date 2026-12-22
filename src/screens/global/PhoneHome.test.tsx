import { seedBasicSpace } from '@/test/fixtures';
import { renderAtRoute, renderWithProviders, screen } from '@/test/test-utils';
import { stubPhoneViewport } from '@/test/viewport';
import { act } from '@testing-library/react';
import { db } from '@/db/db';
import { useUI } from '@/store/ui';
import userEvent from '@testing-library/user-event';
import { WriteScreen } from '@/screens/space/Write';
import { HomeScreen } from './Home';
import { NotFoundScreen } from './NotFound';

describe('the quiet screens on a phone', () => {
  beforeEach(() => { stubPhoneViewport(); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('goes straight back to the document edited last', async () => {
    await seedBasicSpace();
    const [doc] = await db.docs.toArray();
    await db.docs.update(doc.id, { name: 'The bell', updatedAt: Date.now() + 1000 });
    renderWithProviders(<HomeScreen />);
    const link = await screen.findByRole('link', { name: /Continue writing.*The bell/ });
    expect(link).toHaveAttribute('href', `/s/s1/d/${doc.id}`);
    expect(await screen.findByTestId('phone-home-space-s1')).toHaveTextContent(/\d documents?/);
  });

  it('offers only a new space when there are none', async () => {
    renderWithProviders(<HomeScreen />);
    expect(await screen.findByRole('link', { name: 'Start a new space' })).toBeInTheDocument();
    expect(screen.queryByTestId('phone-home-continue')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your spaces' })).not.toBeInTheDocument();
  });

  it('leads from a broken link back to the current space', () => {
    act(() => { useUI.setState({ currentSpaceId: 's1' }); });
    renderWithProviders(<NotFoundScreen />);
    expect(screen.getByRole('link', { name: 'Back to writing' })).toHaveAttribute('href', '/s/s1');
  });

  it('starts a document in an empty space', async () => {
    await seedBasicSpace();
    await db.docs.clear();
    renderAtRoute(<WriteScreen />, { path: '/s/:spaceId', initialEntries: ['/s/s1'] });
    await userEvent.click(await screen.findByTestId('empty-new-document'));
    await vi.waitFor(async () => { expect(await db.docs.count()).toBe(1); });
  });
});
