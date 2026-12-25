import { expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen, within } from '@/shared/testing/test-utils';
import { FloatingToolbar } from './FloatingToolbar';

it('connects the shared toolbar to Writer commands and active formats', async () => {
  const user = userEvent.setup();
  const commands = {
    onHeading: vi.fn(),
    onList: vi.fn(),
    onBold: vi.fn(),
    onItalic: vi.fn(),
    onQuote: vi.fn(),
  };
  renderWithProviders(<FloatingToolbar block="h2" bold italic={false} style={{}} {...commands} />);
  const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
  expect(toolbar).toBeVisible();
  for (const button of within(toolbar).getAllByRole('button')) {
    expect(button).toHaveAccessibleName();
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  }
  expect(screen.getByRole('button', { name: 'Heading 2', pressed: true })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Heading 4' }));
  await user.click(screen.getByRole('button', { name: 'Bullet list' }));
  await user.click(screen.getByRole('button', { name: 'Numbered list' }));
  await user.click(screen.getByRole('button', { name: 'Blockquote' }));
  await user.click(screen.getByRole('button', { name: 'Bold', pressed: true }));
  screen.getByRole('button', { name: 'Italic', pressed: false }).focus();
  await user.keyboard('{Enter}');
  expect(commands.onHeading).toHaveBeenCalledWith('h4');
  expect(commands.onList).toHaveBeenNthCalledWith(1, 'bullet');
  expect(commands.onList).toHaveBeenNthCalledWith(2, 'number');
  expect(commands.onQuote).toHaveBeenCalledOnce();
  expect(commands.onBold).toHaveBeenCalledOnce();
  expect(commands.onItalic).toHaveBeenCalledOnce();
});
