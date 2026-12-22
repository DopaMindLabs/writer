import userEvent from '@testing-library/user-event';
import { db } from '@/db/db';
import { renderWithProviders, screen } from '@/test/test-utils';
import { sampleSpace, seedBasicSpace } from '@/test/fixtures';
import { SpaceSwitcherButton } from './SpaceSwitcherButton';

const openSwitcher = async () => {
  await seedBasicSpace();
  await db.spaces.put({ ...sampleSpace, id: 's2', name: 'Second Space', tag: 'SEC' });
  renderWithProviders(<SpaceSwitcherButton spaceId="s1" />, { initialEntries: ['/s/s1/d/d1'] });
  await userEvent.click(await screen.findByRole('button', { name: 'Switch space, Test Space' }));
  await screen.findByTestId('space-switcher-s2');
};

describe('SpaceSwitcherButton', () => {
  it('lists every space and marks the open one', async () => {
    await openSwitcher();
    expect(screen.getByTestId('space-switcher-s1')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByTestId('space-switcher-s2')).not.toHaveAttribute('aria-current');
  });

  it('links to a new space and to the open space settings', async () => {
    await openSwitcher();
    expect(screen.getByRole('link', { name: 'New space' })).toHaveAttribute('href', '/new');
    expect(screen.getByRole('link', { name: 'Test Space settings' })).toHaveAttribute('href', '/s/s1/settings');
  });

  it('closes once a space is chosen', async () => {
    await openSwitcher();
    await userEvent.click(screen.getByTestId('space-switcher-s2'));
    expect(screen.queryByTestId('space-switcher-sheet')).not.toBeInTheDocument();
  });

  describe('snapshot', () => {
    it('should match the open switcher', async () => {
      await openSwitcher();
      expect(screen.getByTestId('space-switcher-sheet')).toMatchSnapshot();
    });
  });
});
