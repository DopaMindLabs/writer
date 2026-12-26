import { describe, it, expect } from 'vitest';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { HelpNav } from './HelpNav';

describe('HelpNav', () => {
  it('renders category labels and article links', () => {
    renderWithProviders(<HelpNav />);
    // The category heading and its first article share a name.
    expect(screen.getAllByText('Getting started')).toHaveLength(2);
    const link = screen.getByRole('link', { name: 'Getting started' });
    expect(link).toHaveAttribute('href', '/help/getting-started');
  });

  it('links to the keyboard shortcuts article', () => {
    renderWithProviders(<HelpNav />);
    expect(
      screen.getByRole('link', { name: 'Keyboard shortcuts' }),
    ).toHaveAttribute('href', '/help/keyboard-shortcuts');
  });
});
