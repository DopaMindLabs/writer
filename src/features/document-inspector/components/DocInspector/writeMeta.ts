import type { Doc } from '@/core/database/schema';
import { updateDocMeta } from '@/features/documents/services';

export const writeMeta = (doc: Doc, patch: Partial<Doc['meta']>): void => {
  void updateDocMeta(doc.id, patch);
};
