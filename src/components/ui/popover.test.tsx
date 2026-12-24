import { renderWithProviders, screen, waitFor } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverClose,
} from './popover';

const Harness = () => {
  return (
    <Popover>
      <PopoverTrigger>open</PopoverTrigger>
      <PopoverContent>
        <div>hello popover</div>
        <PopoverClose>close</PopoverClose>
      </PopoverContent>
    </Popover>
  );
};

describe('Popover primitives', () => {
  it('opens on trigger click and portals content', async () => {
    renderWithProviders(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'open' }));
    expect(await screen.findByText('hello popover')).toBeInTheDocument();
  });

  it('closes when PopoverClose is activated', async () => {
    renderWithProviders(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'open' }));
    expect(await screen.findByText('hello popover')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'close' }));
    expect(screen.queryByText('hello popover')).not.toBeInTheDocument();
  });

  it('moves focus into the popover and returns it to the trigger on Escape', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    const trigger = screen.getByRole('button', { name: 'open' });
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    const close = await screen.findByRole('button', { name: 'close' });
    await waitFor(() => { expect(close).toHaveFocus(); });
    await user.keyboard('{Escape}');
    await waitFor(() => { expect(trigger).toHaveFocus(); });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  describe('snapshot', () => {
    it('should match the snapshot of the open popover content', async () => {
      const { baseElement } = renderWithProviders(<Harness />);
      await userEvent.click(screen.getByRole('button', { name: 'open' }));
      expect(await screen.findByText('hello popover')).toBeInTheDocument();
      expect(baseElement).toMatchSnapshot();
    });
  });
});
