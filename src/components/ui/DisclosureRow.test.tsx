import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { Button } from './Button';
import { DisclosureRow } from './DisclosureRow';

it('keeps the disclosure, its panel and the trailing action distinct', async () => {
  const user = userEvent.setup();
  const toggle = vi.fn();
  const rename = vi.fn();
  const row = (open: boolean) => (
    <DisclosureRow label="Logic" expanded={open} onToggle={toggle} count={0} description="0 pages"
      actions={<Button onClick={rename}>Rename</Button>}>Contents</DisclosureRow>
  );
  const { rerender } = render(row(false));
  const trigger = screen.getByRole('button', { name: 'Logic', expanded: false });
  expect(trigger).toHaveAccessibleDescription('0 pages');
  expect(screen.queryByText('Contents')).not.toBeInTheDocument();
  await user.tab();
  await user.keyboard('{Enter}');
  expect(toggle).toHaveBeenCalledOnce();
  rerender(row(true));
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Contents')).toHaveAttribute('id', trigger.getAttribute('aria-controls'));
  await user.click(screen.getByRole('button', { name: 'Rename' }));
  expect(rename).toHaveBeenCalledOnce();
  expect(toggle).toHaveBeenCalledOnce();
});
