import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkZoom } from './InkZoom';

it('offers labelled zoom controls and a fit command', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkZoom api={api} />);
  await user.click(screen.getByRole('button', { name: 'Zoom in' }));
  expect(api.setViewport).toHaveBeenCalledWith({ x: 0, y: 0, zoom: 1.25 });
  await user.click(screen.getByRole('button', { name: 'Zoom out' }));
  expect(api.setViewport).toHaveBeenLastCalledWith({ x: 0, y: 0, zoom: 0.8 });
  await user.click(screen.getByRole('button', { name: '100%, back to 100%' }));
  expect(api.setViewport).toHaveBeenLastCalledWith({ x: 0, y: 0, zoom: 1 });
  await user.click(screen.getByRole('button', { name: 'Fit writing' }));
  expect(api.fitToContent).toHaveBeenCalledOnce();
});
