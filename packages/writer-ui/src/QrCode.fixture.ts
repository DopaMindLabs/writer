import { encode } from 'uqr';
import type { QrEncoder } from './QrCode.js';

/** Exercise the real geometry contract without installing the host's pairing stack. */
export const exampleEncoder: QrEncoder = (text, { ecc }) => {
  if (text.length === 0 || text.length > 2953) throw new RangeError('Outside QR capacity');
  const { data, size } = encode(text, { ecc, border: 4 });
  const path = data.map((row, y) => row.map((dark, x) =>
    dark ? `M${String(x)} ${String(y)}h1v1h-1z` : '',
  ).join('')).join('');
  return { viewBox: `0 0 ${String(size)} ${String(size)}`, path };
};
