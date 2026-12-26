import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { PairingCountdown } from './PairingCountdown';

describe('PairingCountdown', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('shows whole seconds left without announcing every tick', () => {
    vi.useFakeTimers();
    renderWithProviders(<PairingCountdown expiresAt={Date.now() + 60_010} />);
    const timer = screen.getByRole('timer');
    expect(timer).toHaveAttribute('aria-live', 'off');
    expect(timer).toHaveTextContent('Expires in 1:01');
    act(() => { vi.advanceTimersByTime(1_000); });
    expect(timer).toHaveTextContent('Expires in 1:00');
    act(() => { vi.advanceTimersByTime(55_000); });
    expect(timer).toHaveTextContent('Expires in 0:05');
  });

  it('catches up to wall time on wake and stops ticking when unmounted', () => {
    vi.useFakeTimers();
    const deadline = Date.now() + 300_000;
    const { unmount } = renderWithProviders(<PairingCountdown expiresAt={deadline} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Expires in 5:00');
    vi.setSystemTime(deadline - 2500);
    act(() => { window.dispatchEvent(new Event('pageshow')); });
    expect(screen.getByRole('timer')).toHaveTextContent('Expires in 0:03');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
