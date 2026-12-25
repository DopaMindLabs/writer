import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { CloudDeviceRevokedBanner } from './CloudDeviceRevokedBanner';

describe('CloudDeviceRevokedBanner', () => {
  it('explains that the slot for this device was freed elsewhere', () => {
    renderWithProviders(<CloudDeviceRevokedBanner />);
    expect(screen.getByTestId('cloud-device-revoked')).toBeInTheDocument();
    expect(screen.getByText(/slot on your account was freed/i)).toBeInTheDocument();
    expect(screen.getByText(/sign out to finish/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
