import type { EncryptedSyncFrame, MaterialiseResult, SyncInboxEntry } from 'writer-sync/operations';

/** Local and remote writes must both remain ordered and discoverable after compaction. */
export const operationReceipt = (
  frame: EncryptedSyncFrame,
  result: MaterialiseResult,
): SyncInboxEntry => ({
  operationId: frame.operationId,
  accessScopeId: frame.accessScopeId,
  deviceId: frame.deviceId,
  logicalAt: frame.logicalAt,
  entityTable: frame.entityTable,
  entityId: frame.entityId,
  result,
  receivedAt: frame.logicalAt.millis,
});
