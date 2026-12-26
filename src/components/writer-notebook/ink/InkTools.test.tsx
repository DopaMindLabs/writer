import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkTools } from './InkTools';

it('communicates the current tool and availability of undo and redo', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkTools api={api} />);
  expect(screen.getByRole('button', { name: 'Pen, default colour', pressed: true })).toHaveAttribute('aria-haspopup', 'dialog');
  expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(api.undo).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: 'Lasso' }));
  expect(api.setTool).toHaveBeenCalledWith('lasso');
});

it('returns focus to the selected brush after using its settings', async () => {
  const api = inkController({ canRedo: true });
  const user = userEvent.setup();
  render(<InkTools api={api} />);
  const pen = screen.getByRole('button', { name: 'Pen, default colour' });
  await user.click(pen);
  expect(screen.getByRole('dialog', { name: 'Tool settings' })).toBeVisible();
  await user.keyboard('{Escape}');
  await waitFor(() => { expect(pen).toHaveFocus(); });
  await user.click(screen.getByRole('button', { name: 'Redo' }));
  expect(api.redo).toHaveBeenCalledOnce();
});

it('keeps all tools available from the lasso and hides them while locked', () => {
  const { rerender } = render(<InkTools api={inkController({ tool: 'lasso' })} />);
  expect(screen.getByRole('button', { name: 'Pen, default colour' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Pencil, graphite' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Highlighter, yellow' })).toBeEnabled();
  rerender(<InkTools api={inkController({ readOnly: true })} />);
  expect(screen.queryByRole('toolbar')).toBeNull();
});

it('uses one keyboard stop and opens settings from the colour square', async () => {
  const user = userEvent.setup();
  const api = inkController({ tool: 'pencil' });
  render(<InkTools api={api} />);
  const swatch = screen.getByRole('button', { name: 'Pencil colour, width and opacity' });
  await user.tab();
  expect(screen.getByRole('button', { name: 'Pencil, graphite' })).toHaveFocus();
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
  await user.keyboard('{Home}{ArrowRight}');
  expect(screen.getByRole('button', { name: 'Pencil, graphite' })).toHaveFocus();
  await user.keyboard('{End}{ArrowLeft}');
  expect(swatch).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('slider', { name: 'Width' })).toHaveAttribute('aria-valuenow', '2');
  await user.keyboard('{Escape}');
  await waitFor(() => { expect(swatch).toHaveFocus(); });
});

it('can resume writing from the colour button when using an eraser', async () => {
  const api = inkController({ tool: 'eraser' });
  render(<InkTools api={api} />);
  await userEvent.click(screen.getByRole('button', { name: 'Pen colour, width and opacity' }));
  expect(api.setTool).toHaveBeenCalledWith('pen');
});
