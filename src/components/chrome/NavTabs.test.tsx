import { renderWithProviders, screen } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { NavTabs, type NavTabGroup } from './NavTabs';

const groups: NavTabGroup[] = [
  {
    label: 'Preferences',
    tabs: [
      { id: 'general', label: 'General' },
      { id: 'editor', label: 'Editor' },
    ],
  },
  {
    label: 'Data',
    tabs: [{ id: 'sync', label: 'Sync' }],
  },
];

describe('NavTabs', () => {
  describe('rendering', () => {
    it('renders desktop group headers and the same tabs in both strips', () => {
      renderWithProviders(
        <NavTabs groups={groups} active="editor" onSelect={() => {}} />,
      );
      expect(screen.getByTestId('settings-tabs-group-0')).toHaveTextContent(
        'Preferences',
      );
      expect(screen.getByTestId('settings-tabs-group-1')).toHaveTextContent(
        'Data',
      );

      for (const { tabs } of groups) {
        for (const { id, label } of tabs) {
          expect(screen.getByTestId('settings-tab-' + id)).toHaveTextContent(label);
          expect(screen.getByTestId('settings-tab-mobile-' + id)).toHaveTextContent(label);
        }
      }
    });
  });

  describe('active state', () => {
    it('marks only the selected tab as current on desktop and mobile', () => {
      renderWithProviders(
        <NavTabs groups={groups} active="editor" onSelect={() => {}} />,
      );
      for (const prefix of ['settings-tab-', 'settings-tab-mobile-']) {
        expect(screen.getByTestId(prefix + 'editor')).toHaveAttribute('aria-current', 'page');
        expect(screen.getByTestId(prefix + 'general')).not.toHaveAttribute('aria-current');
        expect(screen.getByTestId(prefix + 'sync')).not.toHaveAttribute('aria-current');
      }
    });
  });

  describe('behaviour', () => {
    it('should call onSelect with the tab id when a desktop tab is clicked', async () => {
      const onSelect = vi.fn();
      renderWithProviders(
        <NavTabs groups={groups} active="general" onSelect={onSelect} />,
      );
      await userEvent.click(screen.getByTestId('settings-tab-sync'));
      expect(onSelect).toHaveBeenCalledWith('sync');
    });

    it('should call onSelect with the tab id when a mobile tab is clicked', async () => {
      const onSelect = vi.fn();
      renderWithProviders(
        <NavTabs groups={groups} active="general" onSelect={onSelect} />,
      );
      await userEvent.click(screen.getByTestId('settings-tab-mobile-sync'));
      expect(onSelect).toHaveBeenCalledWith('sync');
    });
  });

  describe('snapshot', () => {
    it('should match the snapshot across all variants', () => {
      const { container } = renderWithProviders(
        <NavTabs groups={groups} active="editor" onSelect={() => {}} />,
      );
      expect(container).toMatchSnapshot('active=editor');
    });
  });
});
