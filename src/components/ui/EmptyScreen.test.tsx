import { renderWithProviders, screen } from '@/test/test-utils';
import { EmptyScreen } from './EmptyScreen';

describe('EmptyScreen', () => {
  it('says what happened and offers the next step', () => {
    renderWithProviders(
      <EmptyScreen title="Nothing here" body="Start something."><button type="button">Start</button></EmptyScreen>,
    );
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument();
    expect(screen.getByText('Start something.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});
