import { vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/core/database/seed', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/core/database/seed')>();
  return {
    ...actual,
    resetAndReseed: vi.fn(async () => {}),
  };
});

vi.mock('@/editor/Editor', () => ({
  Editor: () => <div data-testid="editor-stub" />,
}));

const modules = vi.hoisted(() => ({ pdfLoaded: false }));
vi.mock('@dopamindlabs/writer-pdf/bytes', async (importOriginal) => {
  modules.pdfLoaded = true;
  return importOriginal<typeof import('@dopamindlabs/writer-pdf/bytes')>();
});

const { App } = await import('./App');
const { resetAndReseed } = await import('@/core/database/seed');
const { keyMismatchState } = await import('@/core/cloud/crypto/keyMismatchState');
const { keylessLockState } = await import('@/core/cloud/crypto/keylessLockState');
const { deviceLimitState } = await import('@/core/cloud/deviceLimitState');

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    vi.mocked(resetAndReseed).mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    keyMismatchState.set(false);
    keylessLockState.set(false);
    deviceLimitState.set(false);
  });

  it('keeps the PDF engine out of application startup', () => {
    expect(modules.pdfLoaded).toBe(false);
  });

  it('renders ready state with the router', async () => {
    const { findByText } = render(<App />);
    expect(await findByText(/LIpsum/)).toBeInTheDocument();
  });

  it('renders a skip-to-content link as the first focusable element', async () => {
    const { findByRole } = render(<App />);
    const link = await findByRole('link', { name: 'Skip to content' });
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('calls resetAndReseed when ?reseed=1 query param is present', async () => {
    window.history.replaceState({}, '', '/?reseed=1');
    render(<App />);
    await waitFor(() => { expect(resetAndReseed).toHaveBeenCalled(); });
    expect(window.location.search).not.toContain('reseed');
  });

  it('ignores ?reseed=1 in production builds', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_E2E', '');
    window.history.replaceState({}, '', '/?reseed=1');
    const { findByText } = render(<App />);
    expect(await findByText(/LIpsum/)).toBeInTheDocument();
    expect(resetAndReseed).not.toHaveBeenCalled();
  });

  it('honours ?reseed=1 in the e2e build (VITE_E2E=1)', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_E2E', '1');
    window.history.replaceState({}, '', '/?reseed=1');
    render(<App />);
    await waitFor(() => { expect(resetAndReseed).toHaveBeenCalled(); });
  });

  it('forces the key-mismatch signal via ?cloud-mismatch=1', async () => {
    window.history.replaceState({}, '', '/?cloud-mismatch=1');
    render(<App />);
    await waitFor(() => { expect(keyMismatchState.current()).toBe(true); });
    expect(window.location.search).not.toContain('cloud-mismatch');
  });

  it('forces the keyless-lock signal via ?cloud-keyless=1', async () => {
    window.history.replaceState({}, '', '/?cloud-keyless=1');
    render(<App />);
    await waitFor(() => { expect(keylessLockState.current()).toBe(true); });
    expect(window.location.search).not.toContain('cloud-keyless');
  });

  it('forces the device-limit block via ?cloud-devices=full', async () => {
    window.history.replaceState({}, '', '/?cloud-devices=full');
    render(<App />);
    await waitFor(() => { expect(deviceLimitState.current()).toBe(true); });
    expect(window.location.search).not.toContain('cloud-devices');
  });

  it('renders boot error when reseed throws', async () => {
    vi.mocked(resetAndReseed).mockRejectedValueOnce(new Error('boom'));
    window.history.replaceState({}, '', '/?reseed=1');
    const { findByText } = render(<App />);
    expect(await findByText('Boot error')).toBeInTheDocument();
    expect(await findByText('boom')).toBeInTheDocument();
  });

  it('recovers from a boot error via the confirmed reset action', async () => {
    const user = userEvent.setup();
    vi.mocked(resetAndReseed).mockRejectedValueOnce(new Error('boom'));
    window.history.replaceState({}, '', '/?reseed=1');
    const { findByRole, findByText } = render(<App />);

    await user.click(
      await findByRole('button', { name: 'Reset local data…' }),
    );
    expect(resetAndReseed).toHaveBeenCalledTimes(1);

    await user.click(
      await findByRole('button', { name: 'Erase everything' }),
    );
    await waitFor(() => { expect(resetAndReseed).toHaveBeenCalledTimes(2); });
    expect(await findByText(/LIpsum/)).toBeInTheDocument();
  });
});
