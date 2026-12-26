import { toBase64Url } from 'writer-sync/crypto';

// Undo on two offline devices must address the same asset without exposing the imported stroke ID.
export const inkAssetId = async (pageId: string, strokeId: string): Promise<string> => {
  const bytes = new TextEncoder().encode(JSON.stringify([pageId, strokeId]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return 'ink-' + toBase64Url(new Uint8Array(digest));
};
