import { expect, it, vi } from 'vitest';
import { LoremDB } from '@/db/LoremDB';
import { deriveKeyRing, generateRootSecret } from '@/lib/cloud/crypto/keys';
import * as keyStore from '@/lib/cloud/crypto/keyStore';
import { createEncryptionMiddleware } from '@/lib/cloud/crypto/middleware';
import { sampleWriterNotebookAssets } from '@/test/fixtures';
import { createNotebookAssetReader } from './notebookAssets';
import { remintedMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';

it('refreshes only changed notebook assets and drops decrypted rows when the device locks', async () => {
  const database = new LoremDB('notebook-asset-revisions');
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  const revision = vi.spyOn(keyStore, 'getDeviceKeyRevision').mockReturnValue(1);
  let locked = false;
  const reads: string[] = [];
  database.use(createEncryptionMiddleware({
    hasAnyKey: () => !locked,
    keyFor: ({ operation, primaryKey }) => {
      if (operation === 'read') reads.push(primaryKey);
      return locked ? null : ring;
    },
  }));
  try {
    const [photo, thumbnail] = sampleWriterNotebookAssets;
    const read = createNotebookAssetReader(database, photo.notebookId);
    await database.writerNotebookAssets.bulkAdd([photo, thumbnail]);
    expect(await read()).toHaveLength(2);
    expect(reads).toContain(photo.id);
    reads.length = 0;
    const replacement = remintedMetadata(thumbnail);
    await database.writerNotebookAssets.put(replacement);
    expect(await read()).toContainEqual(expect.objectContaining({ mutationId: replacement.mutationId }));
    expect(reads).toEqual([thumbnail.id]);
    await database.writerNotebookAssets.delete(thumbnail.id);
    expect((await read()).map(({ id }) => id)).toEqual([photo.id]);
    locked = true;
    revision.mockReturnValue(2);
    expect(await read()).toEqual([]);
  } finally {
    revision.mockRestore();
    await database.delete();
  }
});
