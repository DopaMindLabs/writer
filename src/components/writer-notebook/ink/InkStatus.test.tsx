import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { inkController } from '@/test/inkController';
import { InkStatus } from './InkStatus';

it('labels the locked state and exposes an edit action', async () => {
  const user = userEvent.setup();
  const api = inkController({ readOnly: true });
  render(<InkStatus api={api} status="saved" />);
  expect(screen.getByRole('status')).toHaveTextContent('Read-only');
  await user.click(screen.getByRole('button', { name: 'Edit' }));
  expect(api.setReadOnly).toHaveBeenCalledWith(false);
});
