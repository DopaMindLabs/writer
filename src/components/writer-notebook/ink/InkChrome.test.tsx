import { render, within } from '@/test/test-utils';
import { inkController, menuActions } from '@/test/inkController';
import { InkChrome } from './InkChrome';

it('renders status and commands into their respective notebook slots', () => {
  const status = document.createElement('div');
  const controls = document.createElement('div');
  render(<InkChrome api={inkController()} statusSlot={status} toolSlot={controls}
    status="saving" {...menuActions()} />);
  expect(within(status).getByRole('status')).toHaveTextContent('Saving…');
  expect(within(controls).getByRole('button', { name: 'Page actions' })).toBeDefined();
  expect(within(controls).queryByRole('toolbar')).toBeNull();
});
