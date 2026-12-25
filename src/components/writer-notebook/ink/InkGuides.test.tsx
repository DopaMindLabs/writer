import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkGuides } from './InkGuides';

it('allows keyboard access to guides and exposes the input defaults', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkGuides api={api} />);
  await user.tab();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('switch', { name: 'Write with finger' })).not.toBeChecked();
  expect(screen.getByRole('switch', { name: /Ignore touches/ })).toBeChecked();
  await user.click(screen.getByRole('button', { name: 'Grid' }));
  expect(api.setGuide).toHaveBeenCalledWith('grid');
});

it('can adjust touch controls and reset zoom from the tablet menu', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkGuides api={api} touch />);
  await user.click(screen.getByRole('button', { name: 'Guides' }));
  await user.click(screen.getByRole('switch', { name: 'Write with finger' }));
  await user.click(screen.getByRole('switch', { name: /Ignore touches/ }));
  expect(api.setFingerDrawing).toHaveBeenCalledWith(true);
  expect(api.setPalmRejection).toHaveBeenCalledWith(false);
  await user.click(screen.getByRole('button', { name: 'Fit writing' }));
  await user.click(screen.getByRole('button', { name: '100%' }));
  expect(api.fitToContent).toHaveBeenCalledOnce();
  expect(api.setViewport).toHaveBeenCalledWith({ x: 0, y: 0, zoom: 1 });
});
