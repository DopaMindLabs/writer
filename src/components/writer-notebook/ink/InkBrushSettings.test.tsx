import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkBrushSettings } from './InkBrushSettings';

it('names each colour and edits only the chosen brush', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkBrushSettings api={api} brush="highlighter" />);
  expect(screen.getByRole('button', { name: 'Yellow', pressed: true })).toBeVisible();
  expect(screen.getByRole('img', { name: /Preview.*yellow highlighter.*22 pixels.*80 percent/ })).toBeVisible();
  const width = screen.getByRole('slider', { name: 'Width' });
  expect(width).toHaveAttribute('aria-valuemin', '8');
  expect(width).toHaveAttribute('aria-valuemax', '36');
  expect(width).toHaveAttribute('aria-valuetext', '22 pixels');
  await user.click(screen.getByRole('button', { name: '40%' }));
  expect(api.setBrush).toHaveBeenCalledWith('highlighter', { opacity: 0.4 });
});

it('applies width and colour to the active pencil independently of the pen', async () => {
  const api = inkController();
  const user = userEvent.setup();
  render(<InkBrushSettings api={api} brush="pencil" />);
  const width = screen.getByRole('slider', { name: 'Width' });
  expect(width).toHaveAttribute('aria-valuetext', '2 pixels');
  width.focus();
  await user.keyboard('{Home}');
  await user.click(screen.getByRole('button', { name: 'Moss' }));
  await user.click(screen.getByRole('button', { name: 'Pen' }));
  expect(api.setBrush.mock.calls).toEqual([['pencil', { width: 1 }], ['pencil', { color: '#5f7347' }]]);
  expect(api.setTool).toHaveBeenCalledWith('pen');
});

it('allows fine adjustments between the old pen presets', async () => {
  const api = inkController();
  const user = userEvent.setup();
  render(<InkBrushSettings api={api} brush="pen" />);
  expect(screen.getByRole('button', { name: 'Default colour', pressed: true })).toBeVisible();
  const width = screen.getByRole('slider', { name: 'Width' });
  expect(width).toHaveAttribute('aria-valuemin', '1.5');
  expect(width).toHaveAttribute('aria-valuemax', '5');
  width.focus();
  await user.keyboard('{ArrowRight}');
  expect(api.setBrush).toHaveBeenCalledWith('pen', { width: 3.1 });
});
