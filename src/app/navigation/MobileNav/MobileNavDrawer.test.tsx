import userEvent from '@testing-library/user-event';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import {
  renderWithProviders,
  screen,
  act,
  waitFor,
  fireEvent,
} from '@/shared/testing/test-utils';
import { FIXED_TIME, sampleSpace, seedBasicSpace } from '@/shared/testing/fixtures/fixtures';
import { db } from '@/core/database/db';
import { useUI } from '@/core/state/ui';
import { MobileNavDrawer } from './MobileNavDrawer';

const openAfterMount = async () => {
  await act(async () => {
    useUI.getState().setMobileNavOpen(true);
    await Promise.resolve();
  });
};

const RoutedDrawer = () => {
  const { docId } = useParams();
  return <MobileNavDrawer spaceId="s1" activeDocId={docId ?? null} />;
};

const DrawerRoutes = ({ to, replace }: { to?: string; replace?: boolean }) => (
  <>
    <Routes>
      <Route path="/s/:spaceId" element={<RoutedDrawer />} />
      <Route path="/s/:spaceId/d/:docId" element={<RoutedDrawer />} />
    </Routes>
    {to && <Navigate to={to} replace={replace} />}
  </>
);

describe('MobileNavDrawer', () => {
  it('keeps the drawer open through the first document redirect and closes on navigation', async () => {
    await seedBasicSpace();
    const view = renderWithProviders(<DrawerRoutes />, { initialEntries: ['/s/s1'] });
    await openAfterMount();
    await screen.findByTestId('sidebar-doc-d1-name');
    view.rerender(<DrawerRoutes to="/s/s1/d/d1" replace />);
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    view.rerender(<DrawerRoutes to="/s/s1/d/d2" />);
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
  });

  it('does not render Dialog content when closed', () => {
    renderWithProviders(<MobileNavDrawer spaceId="s1" activeDocId={null} />);
    expect(useUI.getState().mobileNavOpen).toBe(false);
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('renders Sidebar contents when open', async () => {
    await seedBasicSpace();
    renderWithProviders(
      <MobileNavDrawer spaceId="s1" activeDocId="d1" />,
      { initialEntries: ['/s/s1/d/d1'] },
    );
    await openAfterMount();
    expect(await screen.findByText('Sample Doc')).toBeInTheDocument();
  });

  it('lets Escape cancel an inline rename before it closes the drawer', async () => {
    const user = userEvent.setup();
    await seedBasicSpace();
    renderWithProviders(<MobileNavDrawer spaceId="s1" activeDocId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    await openAfterMount();
    await user.click(await screen.findByTestId('sidebar-doc-d1-menu'));
    await user.click(await screen.findByTestId('sidebar-doc-d1-rename'));
    const input = await screen.findByTestId('sidebar-doc-d1-rename-input');
    expect(input).toHaveFocus();
    await user.clear(input);
    await user.keyboard('Discarded{Escape}');

    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    expect(screen.getByTestId('sidebar-doc-d1-name')).toHaveTextContent('Sample Doc');
    expect((await db.docs.get('d1'))?.name).toBe('Sample Doc');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    await db.spaces.put(sampleSpace);
    renderWithProviders(<MobileNavDrawer spaceId="s1" activeDocId={null} />);
    await openAfterMount();
    await screen.findByRole('dialog');
    // Opening the drawer autofocuses the SpaceRail alpha chip, whose tooltip
    // becomes the topmost dismissable layer; blur it so Escape hits the drawer.
    act(() => { (document.activeElement as HTMLElement | null)?.blur(); });
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      { expect(useUI.getState().mobileNavOpen).toBe(false); },
    );
  });
});

describe('snapshot', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['Date', 'setTimeout', 'clearTimeout'],
      shouldAdvanceTime: true,
    });
    vi.setSystemTime(FIXED_TIME);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('matches the open drawer with the seeded space contents', async () => {
    await seedBasicSpace();
    renderWithProviders(<MobileNavDrawer spaceId="s1" activeDocId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    await openAfterMount();
    await screen.findByText('Sample Doc');
    // The rail's spaces resolve from a live query of their own, so waiting on
    // the document list alone snapshots a drawer that is still filling in. On a
    // fast enough machine that race is lost every time.
    await screen.findByTestId('space-rail-space-s1');
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).toMatchSnapshot();
  });
});
