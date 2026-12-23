import { within } from '@testing-library/react';
import { fireEvent, renderWithProviders } from '@/test/test-utils';
import { useUI } from '@/store/ui';
import { SettingsScreen } from './Settings';

describe('SettingsScreen', () => {
  it('offers opt-in Zotero on its own global settings tab', () => {
    const { getByRole } = renderWithProviders(<SettingsScreen />, { initialEntries: ['/settings?tab=zotero'] });
    expect(getByRole('heading', { name: 'Zotero' })).toBeVisible();
    expect(getByRole('button', { name: 'Connect with Zotero' })).toBeEnabled();
  });
  it('renders the Editor tab by default with the floating-toolbar control', () => {
    const { getByRole, getByText } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings'],
    });
    expect(getByRole('heading', { name: 'Editor' })).toBeInTheDocument();
    expect(getByText('Floating toolbar')).toBeInTheDocument();
  });

  it('toggles floatingToolbarEnabled via the On chip', () => {
    const { getByTestId } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings'],
    });
    const row = within(getByTestId('setting-floating-toolbar'));
    expect(useUI.getState().floatingToolbarEnabled).toBe(false);
    fireEvent.click(row.getByRole('button', { name: 'On' }));
    expect(useUI.getState().floatingToolbarEnabled).toBe(true);
    fireEvent.click(row.getByRole('button', { name: 'Off' }));
    expect(useUI.getState().floatingToolbarEnabled).toBe(false);
  });

  it('does not render a standalone Theme tab (theme moved to Quick Settings)', () => {
    const { queryByRole } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings'],
    });
    expect(queryByRole('button', { name: 'Theme' })).not.toBeInTheDocument();
  });

  it('shows a disabled checkbox on a coming-soon row', () => {
    const { getAllByRole } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings'],
    });
    const checkboxes = getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);
    for (const cb of checkboxes) {
      expect(cb).toBeDisabled();
    }
  });

  it('renders the profile panel on the profile tab', async () => {
    const { findByRole, getByTestId } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings?tab=profile'],
    });
    expect(
      await findByRole('heading', { name: 'Profile' }),
    ).toBeInTheDocument();
    expect(getByTestId('profile-privacy-notice')).toBeInTheDocument();
    expect(getByTestId('setting-display-name')).toBeInTheDocument();
  });

  it.each(['typography', 'shortcuts', 'backups'])('renders the %s tab when activated', (tab) => {
    const { getByRole } = renderWithProviders(<SettingsScreen />, {
      initialEntries: [`/settings?tab=${tab}`],
    });
    expect(getByRole('heading', { name: new RegExp(tab, 'i') })).toBeInTheDocument();
  });

  it('renders the real export/import tab with a working import control', () => {
    const { getByTestId } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings?tab=export'],
    });
    expect(getByTestId('settings-export-import')).toBeInTheDocument();
    expect(getByTestId('settings-import-button')).toBeEnabled();
    expect(getByTestId('settings-import-file-input')).toHaveAttribute(
      'type',
      'file',
    );
  });

  it('stacks every sibling section of the active group on one page', () => {
    const { getByRole } = renderWithProviders(<SettingsScreen />, {
      initialEntries: ['/settings'],
    });
    expect(getByRole('heading', { name: 'General' })).toBeInTheDocument();
    expect(getByRole('heading', { name: 'Editor' })).toBeInTheDocument();
    expect(getByRole('heading', { name: /typography/i })).toBeInTheDocument();
  });

  it('swaps the stacked page when a tab in another group is selected', () => {
    const { getByTestId, getByRole, queryByRole } = renderWithProviders(
      <SettingsScreen />,
      { initialEntries: ['/settings'] },
    );
    fireEvent.click(getByTestId('settings-tab-profile'));
    expect(getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    expect(queryByRole('heading', { name: 'Editor' })).not.toBeInTheDocument();
  });
});
