import type { SyncAttachmentChunk } from '@/core/database/schema';
import { invariant } from '@/shared/utils/invariant';
import { fromBase64 } from 'writer-sync/crypto';

export const contentOf = (rows: readonly SyncAttachmentChunk[]): Uint8Array => {
  const ordered = [...rows].sort((left, right) => left.index - right.index);
  ordered.forEach((row, index) => {
    invariant(row.index === index, 'attachment chunks are not contiguous');
  });
  const chunks = ordered.map((row) => fromBase64(row.bytes));
  const content = new Uint8Array(
    chunks.reduce((total, chunk) => total + chunk.length, 0),
  );
  let offset = 0;
  for (const chunk of chunks) {
    content.set(chunk, offset);
    offset += chunk.length;
  }
  return content;
};
