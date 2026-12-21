import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { MAX_QR_CHUNK_BYTES, splitIntoQrParts } from 'writer-sync/pairing';
import { PairingCodeScanner } from './PairingCodeScanner';

const SESSION = 'c2Vzc2lvbi1pZC0xMjM0';

const symbolsFor = (text: string, sessionId = SESSION): string[] =>
  splitIntoQrParts({ sessionId, text });

/**
 * Text long enough to need `parts` symbols, expressed against the codec's own
 * chunk size — a literal length would silently collapse to one symbol the next
 * time that limit moves.
 */
const spanning = (character: string, parts: number): string =>
  character.repeat(MAX_QR_CHUNK_BYTES * (parts - 1) + 1);

/**
 * Paste is the camera-free path, and the one a test can drive honestly. No
 * clearing between symbols: the field empties itself on submit, and relying on
 * that here is what keeps the regression visible if it ever stops.
 */
const paste = async (symbol: string): Promise<void> => {
  const user = userEvent.setup();
  await user.click(screen.getByLabelText('Or paste the code text'));
  await user.paste(symbol);
  await user.click(screen.getByRole('button', { name: 'Use this code' }));
};

describe('PairingCodeScanner', () => {
  it('accepts a complete copied reply in one paste without changing the order of its content', async () => {
    const text = spanning('a', 2) + 'b';
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);
    await paste(symbolsFor(text).join(' '));
    expect(onPayload).toHaveBeenCalledExactlyOnceWith(text);
  });

  it('rejects invalid batches atomically and keeps the original scan', async () => {
    const text = spanning('a', 3);
    const [one, two, three] = symbolsFor(text);
    const other = symbolsFor(text, 'YW5vdGhlci1zZXNzaW9u');
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);
    await paste(one);
    for (const invalid of [[one, two], [one, two, two], [one, two, other[2]], other]) {
      await paste(invalid.join(' '));
      expect(screen.getByRole('alert')).toBeVisible();
      expect(screen.getByTestId('pairing-scan-progress')).toHaveTextContent('Read 1 of 3');
      expect(onPayload).not.toHaveBeenCalled();
    }
    await paste(two);
    await paste(three);
    expect(onPayload).toHaveBeenCalledExactlyOnceWith(text);
  });

  it('accepts a new session after a completed scan', async () => {
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);
    await paste(symbolsFor('own')[0]);
    await paste(symbolsFor('peer', 'c2Vzc2lvbi1pZC01Njc4')[0]);
    expect(onPayload.mock.calls).toEqual([['own'], ['peer']]);
  });

  it('hands on a single-symbol payload', async () => {
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);

    await paste(symbolsFor('short-payload')[0]);

    expect(onPayload).toHaveBeenCalledWith('short-payload');
  });

  it('withholds a multi-symbol payload until the set is complete', async () => {
    const text = spanning('a', 3);
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);
    const symbols = symbolsFor(text);

    await paste(symbols[0]);
    expect(onPayload).not.toHaveBeenCalled();

    await paste(symbols[1]);
    await paste(symbols[2]);

    expect(onPayload).toHaveBeenCalledExactlyOnceWith(text);
  });

  it('names the symbols it still needs', async () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);

    await paste(symbolsFor(spanning('b', 3))[1]);

    expect(screen.getByTestId('pairing-scan-progress')).toHaveTextContent(
      'Read 1 of 3 symbols. Still to scan: symbols 1, 3.',
    );
  });

  it('names a single outstanding symbol as one symbol, not a count', async () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);
    const symbols = symbolsFor(spanning('b', 2));

    await paste(symbols[0]);

    // "Still needed: 2" read as two more symbols when it meant symbol two.
    expect(screen.getByTestId('pairing-scan-progress')).toHaveTextContent(
      'Read 1 of 2 symbols. Still to scan: symbol 2.',
    );
  });

  it('reports an unreadable symbol without echoing it', async () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);

    await paste('definitely-not-a-pairing-symbol');

    const problem = screen.getByTestId('pairing-scan-problem');
    expect(problem).toBeInTheDocument();
    expect(problem).not.toHaveTextContent('definitely-not-a-pairing-symbol');
  });

  it('announces a refusal assertively', async () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);

    await paste('nonsense');

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('refuses a symbol from a different pairing attempt', async () => {
    const onPayload = vi.fn<(payload: string) => void>();
    renderWithProviders(<PairingCodeScanner onPayload={onPayload} />);

    await paste(symbolsFor(spanning('c', 3))[0]);
    await paste(symbolsFor(spanning('d', 3), 'YW5vdGhlci1zZXNzaW9u')[0]);

    expect(screen.getByTestId('pairing-scan-problem')).toBeInTheDocument();
    expect(onPayload).not.toHaveBeenCalled();
  });

  it('clears the problem once a good symbol arrives', async () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);

    await paste('nonsense');
    await paste(symbolsFor(spanning('e', 3))[0]);

    expect(screen.queryByTestId('pairing-scan-problem')).not.toBeInTheDocument();
  });

  it('shows no progress before anything has been scanned', () => {
    renderWithProviders(<PairingCodeScanner onPayload={vi.fn()} />);

    expect(screen.queryByTestId('pairing-scan-progress')).not.toBeInTheDocument();
  });
});
