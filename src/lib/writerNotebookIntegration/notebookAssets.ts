import Dexie from 'dexie';
import type { LoremDB } from '@/db/LoremDB';
import type { WriterNotebookAsset } from '@/db/schema';
import { getDeviceKeyRevision } from '@/lib/cloud/crypto/keyStore';
import { invariant } from '@/lib/invariant';

type AssetInfo = Pick<WriterNotebookAsset, 'id' | 'mutationId' | 'pageId' | 'size' | 'spaceId'>;
type AssetCache<T extends AssetInfo> = ReadonlyMap<string, T>;

// Only the ID and mutation ID are needed to detect changes from another tab or device.
const readAssetSnapshot = async <T extends AssetInfo>(
  database: LoremDB,
  notebookId: string,
  previous: AssetCache<T>,
): Promise<(T | WriterNotebookAsset)[]> => {
  const table = database.writerNotebookAssets;
  const versions = await table.where('[notebookId+id+mutationId]')
    .between([notebookId], [notebookId, Dexie.maxKey]).keys();
  const current: (T | WriterNotebookAsset)[] = [];
  const changed: string[] = [];
  for (const key of versions) {
    invariant(Array.isArray(key) && typeof key[1] === 'string' && typeof key[2] === 'string', 'Invalid asset key');
    const [, id, mutationId] = key;
    const cached = previous.get(id);
    if (cached?.mutationId === mutationId) current.push(cached);
    else changed.push(id);
  }
  if (changed.length) {
    for (const row of await table.bulkGet(changed)) {
      if (row?.notebookId === notebookId) current.push(row);
    }
  }
  return current;
};

const assetSizes = new WeakMap<LoremDB, AssetCache<AssetInfo>>();

const rememberSizes = (database: LoremDB, assets: readonly AssetInfo[]) => {
  assetSizes.set(database, new Map(assets.map(({ id, mutationId, pageId, size, spaceId }) =>
    [id, { id, mutationId, pageId, size, spaceId }])));
};

export const readPageAssets = async (
  database: LoremDB,
  page: { id: string; notebookId: string; spaceId: string },
) => {
  const previous = assetSizes.get(database) ?? new Map<string, AssetInfo>();
  const assets = await readAssetSnapshot(database, page.notebookId, previous);
  const count = await database.writerNotebookAssets.where('notebookId').equals(page.notebookId).count();
  invariant(assets.length === count, 'Notebook assets unavailable');
  rememberSizes(database, assets);
  const rows: WriterNotebookAsset[] = [];
  const ids: string[] = [];
  let otherBytes = 0;
  for (const asset of assets) {
    invariant(Number.isSafeInteger(asset.size) && asset.size >= 0, 'Invalid notebook asset size');
    if (asset.pageId !== page.id || asset.spaceId !== page.spaceId) otherBytes += asset.size;
    else if ('blob' in asset) rows.push(asset);
    else ids.push(asset.id);
  }
  if (ids.length) {
    for (const row of await database.writerNotebookAssets.bulkGet(ids)) {
      invariant(row?.pageId === page.id && row.spaceId === page.spaceId && row.notebookId === page.notebookId,
        'Notebook page assets unavailable');
      rows.push(row);
    }
  }
  return { rows, otherBytes };
};

// The open view owns decoded payloads. A key change invalidates every previously opened row.
export const createNotebookAssetReader = (database: LoremDB, notebookId: string) => {
  let previous = new Map<string, WriterNotebookAsset>();
  let revision = getDeviceKeyRevision();
  return async () => {
    const next = getDeviceKeyRevision();
    if (next !== revision) previous.clear();
    revision = next;
    const rows = await database.transaction('r', database.writerNotebookAssets,
      () => readAssetSnapshot(database, notebookId, previous));
    if (next !== getDeviceKeyRevision()) return [];
    previous = new Map(rows.map((row) => [row.id, row]));
    rememberSizes(database, rows);
    return rows;
  };
};
