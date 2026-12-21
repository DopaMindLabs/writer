import {
  MAX_QR_CHUNK_BYTES,
  MAX_QR_PARTS,
  PairingError,
  PairingErrorCode,
  joinQrParts,
  parseQrPart,
  type QrCollectionProgress,
  type QrPartCollector,
} from 'writer-sync/pairing';

/** QR version 40 at correction level L, including the symbol header. */
const MAX_SYMBOL_BYTES = 2953;

/** Check a copied batch as a whole before replacing any partial camera scan. */
export const acceptPairingText = (
  collector: QrPartCollector,
  value: string,
): QrCollectionProgress => {
  if (value.length > (MAX_SYMBOL_BYTES + 1) * MAX_QR_PARTS) {
    throw new PairingError(PairingErrorCode.BadQrSequence);
  }
  const symbols = value.split(' ', MAX_QR_PARTS + 1);
  if (symbols.length > MAX_QR_PARTS || symbols.some((s) => s.length > MAX_SYMBOL_BYTES)) {
    throw new PairingError(PairingErrorCode.BadQrSequence);
  }
  if (symbols.length === 1) return collector.accept(value);

  const parts = symbols.map(parseQrPart);
  if (parts.some(({ body }) => body.length > MAX_QR_CHUNK_BYTES || !/^[A-Za-z0-9_-]+$/.test(body))) {
    throw new PairingError(PairingErrorCode.BadQrSequence);
  }
  const text = joinQrParts(parts);
  const { sessionId, total } = parts[0];
  const active = collector.progress();
  if (active.sessionId !== null && (active.sessionId !== sessionId || active.total !== total)) {
    throw new PairingError(PairingErrorCode.BadQrSequence);
  }
  return { sessionId, total, received: total, missing: [], text };
};
