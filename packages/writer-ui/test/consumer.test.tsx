import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { Button } from '@dopamindlabs/writer-ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@dopamindlabs/writer-ui/dialog';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';

it('composes a keyboard-operable search dialog using only the public package', async () => {
  const user = userEvent.setup();
  const input = createRef<HTMLInputElement>();
  render(
    <Dialog>
      <DialogTrigger asChild>
        <Button>Find</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Search</DialogTitle>
        <DialogDescription>Enter a title</DialogDescription>
        <SearchField ref={input} aria-label="Title" />
      </DialogContent>
    </Dialog>,
  );

  const trigger = screen.getByRole('button', { name: 'Find' });
  await user.tab();
  expect(trigger).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(await screen.findByRole('dialog', { name: 'Search' })).toHaveAccessibleDescription(
    'Enter a title',
  );
  expect(input.current).toBe(screen.getByRole('searchbox', { name: 'Title' }));
  expect(input.current).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
