import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/test/test-utils';
import { BottomSheet } from './BottomSheet';

describe('BottomSheet', () => {
  it('renders nothing while closed', () => {
    renderWithProviders(
      <BottomSheet open={false} onOpenChange={() => undefined} title="Spaces">
        <p>Body</p>
      </BottomSheet>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is a dialog named by its title, holding its content', () => {
    renderWithProviders(
      <BottomSheet open onOpenChange={() => undefined} title="Spaces" data-testid="sheet">
        <p>Body</p>
      </BottomSheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Spaces' })).toBe(screen.getByTestId('sheet'));
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('asks to close from the close button and from Escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderWithProviders(
      <BottomSheet open onOpenChange={onOpenChange} title="Spaces">
        <p>Body</p>
      </BottomSheet>,
    );
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledTimes(2);
  });

  describe('snapshot', () => {
    it('should match the open sheet', () => {
      renderWithProviders(
        <BottomSheet open onOpenChange={() => undefined} title="Spaces" data-testid="sheet">
          <p>Body</p>
        </BottomSheet>,
      );
      expect(screen.getByTestId('sheet')).toMatchSnapshot();
    });
  });
});
