import { describe, it, expect, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { CloudSectionDialogs, type CloudSectionDialogsProps } from './CloudSectionDialogs';

const baseProps = (
  overrides: Partial<CloudSectionDialogsProps> = {},
): CloudSectionDialogsProps => ({
  dialog: 'none',
  setDialog: vi.fn(),
  recoveryCode: null,
  setRecoveryCode: vi.fn(),
  onKeyAcquired: vi.fn(),
  onSignInConfirmed: vi.fn(),
  interaction: null,
  ...overrides,
});

describe('CloudSectionDialogs', () => {
  it('renders no dialog in the idle state', () => {
    renderWithProviders(<CloudSectionDialogs {...baseProps()} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['setup', 'passphrase-input'],
    ['unlock', 'passphrase-unlock-dialog'],
    ['signInAck', 'cloud-signin-ack-dialog'],
  ] as const)('opens the %s dialog and requests dismissal on Escape', async (dialog, id) => {
    const setDialog = vi.fn();
    renderWithProviders(<CloudSectionDialogs {...baseProps({ dialog, setDialog })} />);

    expect(await screen.findByTestId(id)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(setDialog).toHaveBeenCalledWith('none'));
  });

  it('shows the recovery code and clears it once acknowledged', async () => {
    const setRecoveryCode = vi.fn();
    renderWithProviders(
      <CloudSectionDialogs
        {...baseProps({ recoveryCode: 'WORD-CODE-1234', setRecoveryCode })}
      />,
    );
    expect(await screen.findByTestId('recovery-code')).toHaveTextContent('WORD-CODE-1234');

    await userEvent.click(screen.getByTestId('recovery-confirm'));
    await userEvent.click(screen.getByTestId('recovery-done'));
    expect(setRecoveryCode).toHaveBeenCalledWith(null);
  });
});
