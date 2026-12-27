import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkSelection } from './InkSelection';

it('can move and clear the selection without dragging', async () => {
  const user = userEvent.setup();
  const api = inkController();
  render(<InkSelection api={api} ids={['dot']} />);
  expect(screen.getByRole('group', { name: '1 stroke' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Move' }));
  await user.click(screen.getByRole('button', { name: 'Move left' }));
  expect(api.moveSelection).toHaveBeenCalledWith(-5, 0);
  await user.click(screen.getByRole('button', { name: 'Done' }));
  expect(api.select).toHaveBeenCalledWith([]);
});
