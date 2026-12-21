import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { PairingReplyCopy } from './PairingReplyCopy';

describe('PairingReplyCopy', () => {
  it('lets a keyboard user copy one reply without reading the clipboard or changing focus', async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, 'writeText');
    const read = vi.spyOn(navigator.clipboard, 'readText');
    renderWithProviders(<PairingReplyCopy symbols={['W1:abcd:1/1:reply']} />);
    await user.tab();
    const copy = screen.getByRole('button', { name: 'Copy reply' });
    expect(copy).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('status')).toHaveTextContent('Reply copied');
    expect(copy).toHaveFocus();
    expect(write).toHaveBeenCalledExactlyOnceWith('W1:abcd:1/1:reply');
    expect(read).not.toHaveBeenCalled();
  });
});
