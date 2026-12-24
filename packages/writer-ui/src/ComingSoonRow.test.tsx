import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComingSoonRow } from './ComingSoonRow';
import { TooltipProvider } from './tooltip';

it('uses the supplied badge and accessible help text for a disabled setting', async () => {
  render(
    <TooltipProvider delayDuration={0}>
      <ComingSoonRow
        label="Sync"
        badgeLabel="In development"
        helpLabel="About sync"
        tooltip="Sync is being tested"
      />
    </TooltipProvider>,
  );
  expect(screen.getByRole('checkbox', { name: 'Sync' })).toBeDisabled();
  expect(screen.getByText('In development')).toBeVisible();
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'About sync' })).toHaveFocus();
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Sync is being tested');
});
