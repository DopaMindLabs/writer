import { describe, expect, it } from 'vitest';
import {
  MAX_QR_CHUNK_BYTES,
  MAX_QR_PARTS,
  PairingError,
  createQrPartCollector,
  splitIntoQrParts,
} from 'writer-sync/pairing';
import { acceptPairingText } from './acceptPairingText';

describe('acceptPairingText', () => {
  it('can finish a camera scan with a matching full copy', () => {
    const collector = createQrPartCollector();
    const text = 'a'.repeat(MAX_QR_CHUNK_BYTES) + 'b';
    const parts = splitIntoQrParts({ text, sessionId: 'session' });
    collector.accept(parts[1]);
    expect(acceptPairingText(collector, parts.join(' ')).text).toBe(text);
  });

  it('leaves collected symbols untouched when a paste is too large, mixed or incomplete', () => {
    const collector = createQrPartCollector();
    const before = collector.accept('W1:session:1/2:first');
    const invalid = [
      'x'.repeat(30_000),
      'x'.repeat(3000),
      'W1:session:1/2:first '.repeat(MAX_QR_PARTS) + 'W1:session:2/2:second',
      'W1:session:1/2:' + 'x'.repeat(MAX_QR_CHUNK_BYTES + 1) + ' W1:session:2/2:second',
      'W1:session:1/2:first W1:session:2/2:invalid!',
      'W1:session:1/3:a W1:session:2/3:b W1:session:3/3:c',
      'W1:session:1/2:first W1:other:2/2:second',
    ];
    for (const value of invalid) {
      expect(() => acceptPairingText(collector, value)).toThrow(PairingError);
      expect(collector.progress()).toEqual(before);
    }
    expect(acceptPairingText(collector, 'W1:session:2/2:second').text).toBe('firstsecond');
  });
});
