import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { WorkshopFallback } from './WorkshopFallback';

describe('WorkshopFallback', () => {
  it('links the empty Workshop to Brain Space without marking it active', () => {
    renderWithProviders(
      <WorkshopFallback spaceId="sp1" onBrainSpace={false} onMediaLibrary={false} notesCount={0} />,
    );
    expect(screen.getByTestId('sidebar-workshop-fallback')).toBeInTheDocument();
    expect(
      screen.getByTestId('sidebar-workshop-fallback-label'),
    ).toHaveTextContent('Workshop');
    expect(screen.getByTestId('sidebar-media-library-link')).toHaveAttribute(
      'href', '/s/sp1/library',
    );
    const link = screen.getByTestId('sidebar-brain-space-link');
    expect(link).toHaveAttribute('href', '/s/sp1/brain-space');
    expect(link).not.toHaveClass('border-ink');
    expect(
      screen.getByTestId('sidebar-brain-space-link-count'),
    ).toHaveTextContent('◌');
  });

  it('forwards the notes count to the brain-space link', () => {
    renderWithProviders(
      <WorkshopFallback spaceId="sp1" onBrainSpace={false} onMediaLibrary={false} notesCount={4} />,
    );
    expect(
      screen.getByTestId('sidebar-brain-space-link-count'),
    ).toHaveTextContent('4◦');
  });

  it('marks the brain-space link active when on the brain space', () => {
    renderWithProviders(
      <WorkshopFallback spaceId="sp1" onBrainSpace onMediaLibrary={false} notesCount={0} />,
    );
    expect(screen.getByTestId('sidebar-brain-space-link')).toHaveClass(
      'border-ink',
    );
  });
});
