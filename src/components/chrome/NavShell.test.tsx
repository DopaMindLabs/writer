import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen, waitFor, within } from '@/test/test-utils';
import { seedMultipleSpaces, sampleSpace } from '@/test/fixtures';
import { stubPhoneViewport } from '@/test/viewport';
import { NavShell } from './NavShell';
import type { NavTabGroup } from './NavTabs';

const groups: NavTabGroup[] = [
  {
    label: 'Preferences',
    tabs: [
      { id: 'general', label: 'General' },
      { id: 'appearance', label: 'Appearance' },
    ],
  },
  {
    label: 'Data',
    tabs: [{ id: 'sync', label: 'Sync' }],
  },
];

const phone = { view: 'list', title: 'Settings', rootPath: '/settings' } as const;

const renderShell = (
  props: Partial<React.ComponentProps<typeof NavShell>> = {},
) =>
  renderWithProviders(
    <NavShell
      variant="global"
      groups={groups}
      active="general"
      onSelect={() => undefined}
      phone={phone}
      {...props}
    >
      <div data-testid="shell-body">Body content</div>
    </NavShell>,
  );

describe('NavShell', () => {
  it('renders the global header and child body', async () => {
    await seedMultipleSpaces();
    renderShell();
    expect(screen.getByText('LIpsum Writer')).toBeInTheDocument();
    expect(screen.getByTestId('shell-body')).toHaveTextContent('Body content');
  });

  it('renders the space header from the supplied space in the space variant', async () => {
    await seedMultipleSpaces();
    renderShell({
      variant: 'space',
      space: sampleSpace,
      activeSpaceId: sampleSpace.id,
    });
    expect(screen.getByText(sampleSpace.name)).toBeInTheDocument();
    expect(screen.getByText(sampleSpace.tag)).toBeInTheDocument();
    expect(screen.getByTestId('nav-shell-home')).toHaveAccessibleName(
      `Open ${sampleSpace.tag} — ${sampleSpace.name}`,
    );
  });

  it('forwards tab selection through onSelect', async () => {
    await seedMultipleSpaces();
    const onSelect = vi.fn();
    renderShell({ onSelect });
    await userEvent.click(screen.getByTestId('settings-tab-appearance'));
    expect(onSelect).toHaveBeenCalledWith('appearance');
  });

  it('overrides the header subtitle and nav label when provided', async () => {
    await seedMultipleSpaces();
    renderShell({ subtitle: 'Help / Documentation', navLabel: 'Help topics' });
    expect(screen.getByText('Help / Documentation')).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Help topics' }),
    ).toBeInTheDocument();
  });

  describe('on a phone', () => {
    beforeEach(() => { stubPhoneViewport(); });
    afterEach(() => { vi.restoreAllMocks(); });

    it('lists every section first, and opens the one tapped', async () => {
      const onSelect = vi.fn();
      renderShell({ onSelect });
      expect(screen.queryByTestId('shell-body')).not.toBeInTheDocument();
      const list = screen.getByRole('navigation', { name: 'Settings sections' });
      expect(within(list).getAllByRole('button')).toHaveLength(3);
      await userEvent.click(screen.getByTestId('phone-nav-sync'));
      expect(onSelect).toHaveBeenCalledWith('sync');
      expect(screen.getByTestId('nav-shell-home')).toHaveAttribute('href', '/');
    });

    it('shows one open section with a way back to the list', () => {
      renderShell({ phone: { ...phone, view: 'page' } });
      expect(screen.getByTestId('shell-body')).toBeInTheDocument();
      expect(screen.queryByTestId('phone-nav-list')).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/settings');
    });

    it('returns from a space to its writing', () => {
      renderShell({ variant: 'space', space: sampleSpace, phone: { ...phone, view: 'landing' } });
      expect(screen.getByTestId('shell-body')).toBeInTheDocument();
      expect(screen.getByTestId('nav-shell-home')).toHaveAttribute('href', `/s/${sampleSpace.id}`);
    });

    it('should match the phone list snapshot', () => {
      const { container } = renderShell();
      expect(container).toMatchSnapshot();
    });
  });

  describe('snapshot', () => {
    it('should match the snapshot across global and space variants', async () => {
      await seedMultipleSpaces();
      const { container } = renderWithProviders(
        <div>
          <NavShell
            variant="global"
            groups={groups}
            active="general"
            onSelect={() => undefined}
            phone={phone}
          >
            <div>Global body</div>
          </NavShell>
          <NavShell
            variant="space"
            groups={groups}
            active="sync"
            onSelect={() => undefined}
            phone={phone}
            space={sampleSpace}
            activeSpaceId={sampleSpace.id}
          >
            <div>Space body</div>
          </NavShell>
        </div>,
      );
      // Wait for the async useSpaces live query to populate the space tiles in
      // BOTH rails before snapshotting. Awaiting only the static 'LIpsum Writer'
      // trigger raced the Dexie query on slower runners (CI), intermittently
      // capturing the snapshot before the tiles rendered.
      await waitFor(() => {
        expect(screen.getAllByTestId('space-rail-space-s3')).toHaveLength(2);
      });
      expect(container).toMatchSnapshot();
    });
  });
});
