import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/shared/testing/test-utils';
import { PairingVerification } from './PairingVerification';

describe('PairingVerification', () => {
  it('shows a labelled, read-only code and what to do if the digits differ', () => {
    renderWithProviders(<PairingVerification code="048213" onConfirm={vi.fn()} />);

    const code = screen.getByLabelText('Verification code');
    expect(code).toBe(screen.getByTestId('pairing-verification-code'));
    expect(code).toHaveTextContent('048213');
    // A field to type the code into is a field an attacker can ask a user to
    // fill. The code is compared by eye, never entered.
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(
      screen.getByText('If they differ, close this and start again.'),
    ).toBeInTheDocument();
  });

  it('confirms only when the user says so', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<PairingVerification code="048213" onConfirm={onConfirm} />);

    expect(onConfirm).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('pairing-verification-confirm'));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('confirms from the keyboard', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<PairingVerification code="048213" onConfirm={onConfirm} />);

    await user.tab();
    await user.keyboard('{Enter}');

    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
