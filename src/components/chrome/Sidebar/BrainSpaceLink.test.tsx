import { renderWithProviders, screen } from '@/test/test-utils';
import { BrainSpaceLink } from './BrainSpaceLink';

describe('BrainSpaceLink', () => {
  it('links to Brain Space and aligns the empty count with document rows', () => {
    renderWithProviders(
      <BrainSpaceLink spaceId="sp1" active={false} count={0} />,
    );
    const link = screen.getByTestId('sidebar-brain-space-link');
    expect(link).toHaveAttribute('href', '/s/sp1/brain-space');
    expect(
      screen.getByTestId('sidebar-brain-space-link-label'),
    ).toHaveTextContent('Brain space');
    // pr-9 matches the doc/section rows' w-7 kebab + gap-2 column.
    expect(link).toHaveClass('pr-9');
    const count = screen.getByTestId('sidebar-brain-space-link-count');
    expect(count).toHaveTextContent('◌');
    expect(count).toHaveClass('inline-flex', 'h-4', 'min-w-3', 'items-center', 'justify-center', 'font-sans', 'text-xs', 'text-ink-3');
  });

  it('shows the note count when there are unsorted notes', () => {
    renderWithProviders(
      <BrainSpaceLink spaceId="sp1" active={false} count={3} />,
    );
    expect(
      screen.getByTestId('sidebar-brain-space-link-count'),
    ).toHaveTextContent('3◦');
  });

  it('marks itself active with the ink rule', () => {
    renderWithProviders(
      <BrainSpaceLink spaceId="sp1" active count={0} />,
    );
    expect(screen.getByTestId('sidebar-brain-space-link')).toHaveClass(
      'border-ink',
    );
  });
});
