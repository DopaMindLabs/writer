import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { CloudDeviceLimitBanner } from './CloudDeviceLimitBanner';

describe('CloudDeviceLimitBanner', () => {
  it('explains the four-device beta limit and offers no key action', () => {
    renderWithProviders(<CloudDeviceLimitBanner />);
    expect(screen.getByTestId('cloud-device-limit')).toBeInTheDocument();
    expect(screen.getByText(/already has four devices/i)).toBeInTheDocument();
    expect(screen.getByText(/free the slot of a device you no longer use/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
