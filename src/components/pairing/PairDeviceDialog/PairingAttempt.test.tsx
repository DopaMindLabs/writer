import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PairingError, PairingErrorCode } from 'writer-sync/pairing';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { renderWithProviders } from '@/test/test-utils';
import { PairingAttempt } from './PairingAttempt';

describe('PairingAttempt', () => {
  it('offers one keyboard retry after expiry with no stale time or verification controls', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const expired = () => Promise.reject(new PairingError(PairingErrorCode.Expired));
    renderWithProviders(
      <Dialog open>
        <DialogContent>
          <PairingAttempt open retry={retry} createSignaller={expired} />
        </DialogContent>
      </Dialog>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('expired');
    expect(screen.queryByRole('timer')).toBeNull();
    expect(screen.queryByTestId('pairing-verification-confirm')).toBeNull();
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(retry).toHaveBeenCalledOnce();
  });
});
