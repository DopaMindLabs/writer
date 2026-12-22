import userEvent from '@testing-library/user-event';
import type { Citation } from '@/db/schema';
import { sampleMetadata } from '@/test/fixtures';
import { renderWithProviders, screen } from '@/test/test-utils';
import { CopyInTextButton } from './CopyInTextButton';

const citation: Citation = {
  ...sampleMetadata(),
  id: 'c1',
  spaceId: 's1',
  key: 'smith2003',
  authors: 'Linda Smith, Esther Thelen',
  title: 'Development as a dynamic system',
  year: 2003,
  type: 'article',
  useCount: 0,
};

describe('CopyInTextButton', () => {
  it('copies the in-text form and says so', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    renderWithProviders(<CopyInTextButton citation={citation} testId="copy" />);
    await user.click(screen.getByTestId('copy'));
    expect(writeText).toHaveBeenCalledWith('(Smith and Thelen, 2003)');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});
