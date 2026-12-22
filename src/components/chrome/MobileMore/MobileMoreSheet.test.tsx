import { act } from '@testing-library/react';
import { renderWithProviders, screen } from '@/test/test-utils';
import { useUI } from '@/store/ui';
import { seedBasicSpace } from '@/test/fixtures';
import { MobileMoreSheet } from './MobileMoreSheet';

describe('MobileMoreSheet', () => {
  beforeEach(() => {
    act(() => {
      useUI.getState().setMobileMoreOpen(false);
      useUI.getState().setMobileInspectorOpen(false);
    });
  });

  it('does not render content when closed', () => {
    renderWithProviders(<MobileMoreSheet spaceId="s1" docId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    expect(screen.queryByTestId('mobile-more-sheet')).not.toBeInTheDocument();
  });

  it('renders menu items when open with spaceId+docId', () => {
    act(() => {
      useUI.getState().setMobileMoreOpen(true);
    });
    renderWithProviders(<MobileMoreSheet spaceId="s1" docId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    expect(screen.getByTestId('mobile-more-sheet')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /space settings/i }),
    ).toHaveAttribute('href', '/s/s1/settings');
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute(
      'href',
      '/about',
    );
    expect(
      screen.getByRole('link', { name: /help & shortcuts/i }),
    ).toHaveAttribute('href', '/help');
    expect(
      screen.getByRole('link', { name: 'Settings' }),
    ).toHaveAttribute('href', '/settings');
    expect(
      screen.getByRole('link', { name: /what's new/i }),
    ).toHaveAttribute('href', '/help/whats-new');
    // Accessibility and Profile reach the sheet from the shared app-menu
    // config, matching the desktop Quick Settings surface.
    expect(
      screen.getByRole('link', { name: /accessibility/i }),
    ).toHaveAttribute('href', '/settings?tab=accessibility');
    expect(screen.getByRole('link', { name: /profile/i })).toHaveAttribute(
      'href',
      '/settings?tab=profile',
    );
    // Items are grouped by context.
    expect(screen.getByText('This space')).toBeInTheDocument();
    expect(screen.getByText('App')).toBeInTheDocument();
    const contact = screen.getByRole('link', { name: /contact/i });
    expect(contact).toHaveAttribute(
      'href',
      'https://github.com/DopaMindLabs/Writer/issues/new',
    );
    expect(contact).toHaveAttribute('target', '_blank');
  });

  it('leaves document actions to the document menu', async () => {
    await seedBasicSpace();
    renderWithProviders(<MobileMoreSheet spaceId="s1" docId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    act(() => {
      useUI.getState().setMobileMoreOpen(true);
    });
    expect(await screen.findByTestId('mobile-more-sheet')).not.toHaveTextContent(
      'Sample Doc',
    );
    act(() => {
      useUI.getState().setMobileMoreOpen(false);
      useUI.getState().setMobileInspectorOpen(true);
    });
    expect(await screen.findByTestId('mobile-inspector-drawer')).toBeInTheDocument();
    expect(screen.getByTestId('doc-inspector-name')).toHaveTextContent('Sample Doc');
  });
});

describe('snapshot', () => {
  beforeEach(() => {
    act(() => {
      useUI.getState().setMobileMoreOpen(false);
      useUI.getState().setMobileInspectorOpen(false);
    });
  });

  it('matches the open sheet with an active doc', () => {
    act(() => {
      useUI.getState().setMobileMoreOpen(true);
    });
    renderWithProviders(<MobileMoreSheet spaceId="s1" docId="d1" />, {
      initialEntries: ['/s/s1/d/d1'],
    });
    expect(screen.getByTestId('mobile-more-sheet')).toMatchSnapshot();
  });

  it('matches the space-level sheet with no active doc', () => {
    act(() => {
      useUI.getState().setMobileMoreOpen(true);
    });
    renderWithProviders(<MobileMoreSheet spaceId="s1" docId={null} />, {
      initialEntries: ['/s/s1'],
    });
    expect(screen.getByTestId('mobile-more-sheet')).toMatchSnapshot();
  });
});
