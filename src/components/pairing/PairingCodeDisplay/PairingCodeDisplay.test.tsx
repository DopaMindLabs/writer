import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { MAX_QR_CHUNK_BYTES, MAX_QR_PARTS, splitIntoQrParts } from 'writer-sync/pairing';
import { PairingCodeDisplay } from './PairingCodeDisplay';

const SESSION = 'c2Vzc2lvbi1pZC0xMjM0';

/** A payload of exactly `parts` symbols, so paging is exercised honestly. */
const payloadOf = (parts: number): string => 'a'.repeat(MAX_QR_CHUNK_BYTES * parts);

describe('PairingCodeDisplay', () => {
  it('only writes the complete reply on request, even from the last symbol', async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, 'writeText');
    const payload = payloadOf(2);
    renderWithProviders(
      <PairingCodeDisplay payload={payload} sessionId={SESSION} kind="answer" />,
    );
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(write).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Copy reply' }));
    expect(write).toHaveBeenCalledExactlyOnceWith(
      splitIntoQrParts({ sessionId: SESSION, text: payload }).join(' '),
    );
    expect(await screen.findByText(/Reply copied/)).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('pairing-code-payload')).toHaveValue(
      `W1:${SESSION}:2/2:${'a'.repeat(MAX_QR_CHUNK_BYTES)}`,
    );
  });

  it('keeps manual copy available when the clipboard is blocked', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('PRIVATE'));
    renderWithProviders(
      <PairingCodeDisplay payload="reply" sessionId={SESSION} kind="answer" />,
    );
    const copy = screen.getByRole('button', { name: 'Copy reply' });
    await user.click(copy);
    expect(await screen.findByRole('status')).toHaveTextContent(/copy the text/i);
    expect(screen.getByRole('status')).not.toHaveTextContent('PRIVATE');
    expect(screen.getByTestId('pairing-code-payload')).toHaveValue(`W1:${SESSION}:1/1:reply`);
    await user.click(copy);
    expect(await screen.findByText(/Reply copied/)).toBeVisible();
  });

  it('shows a single offer as a labelled image and copyable text without a pager', () => {
    const payload = payloadOf(1);
    renderWithProviders(
      <PairingCodeDisplay payload={payload} sessionId={SESSION} kind="offer" />,
    );

    expect(screen.getByRole('img', { name: 'Pairing code from this device' })).toBeInTheDocument();
    expect(screen.getByLabelText('Or copy this text to the other device')).toBe(
      screen.getByTestId('pairing-code-payload'),
    );
    expect(screen.getByTestId('pairing-code-payload')).toHaveValue(
      `W1:${SESSION}:1/1:${payload}`,
    );
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('names an answer differently from an offer', () => {
    renderWithProviders(
      <PairingCodeDisplay payload={payloadOf(1)} sessionId={SESSION} kind="answer" />,
    );

    expect(screen.getByRole('img', { name: 'Reply code from this device' })).toBeInTheDocument();
  });

  it('follows the pager, so the text and the symbol never disagree', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PairingCodeDisplay payload={payloadOf(2)} sessionId={SESSION} kind="offer" />,
    );

    const copyable = (): string =>
      screen.getByTestId<HTMLTextAreaElement>('pairing-code-payload').value;

    expect(copyable()).toContain(`W1:${SESSION}:1/2:`);

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(copyable()).toContain(`W1:${SESSION}:2/2:`);
  });

  it('pages through a payload that needs several symbols', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PairingCodeDisplay payload={payloadOf(3)} sessionId={SESSION} kind="offer" />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Symbol 1 of 3');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('status')).toHaveTextContent('Symbol 2 of 3');
  });

  it('stops at the first and last symbol', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PairingCodeDisplay payload={payloadOf(2)} sessionId={SESSION} kind="offer" />,
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
  });

  it('reports a payload that exceeds the symbol ceiling rather than rendering nothing', () => {
    renderWithProviders(
      <PairingCodeDisplay
        payload={payloadOf(MAX_QR_PARTS + 1)}
        sessionId={SESSION}
        kind="offer"
      />,
    );

    expect(screen.getByTestId('pairing-code-too-large')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
