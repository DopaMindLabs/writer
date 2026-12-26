import JSZip from 'jszip';
import { invariant } from '@/lib/invariant';
import {
  backupFilename,
  generateZipBlob,
  notebookAssetArchivePath,
  readSpaceSnapshot,
  slugify,
  writeMarkdownProjection,
  type NoteAssets,
  type SpaceSnapshot,
} from '@/lib/backup/buildSpaceMarkdownZip';
import { buildManifest, MANIFEST_FILENAME } from './manifest';
import { serializeNoteAttachment, serializeMediaItem, serializeWriterNotebookAsset } from './codecs';

export const RECORDS_DIR = 'records';

const recordPath = (table: string, id: string): string =>
  `${RECORDS_DIR}/${table}/${id}.json`;

const toJson = (record: unknown): string => JSON.stringify(record, null, 1);

const writeTable = (
  zip: JSZip,
  table: string,
  records: readonly { id: string }[],
): void => {
  for (const record of records) {
    zip.file(recordPath(table, record.id), toJson(record));
  }
};

const writeAttachmentRecords = (
  zip: JSZip,
  snapshot: SpaceSnapshot,
  assets: NoteAssets,
): void => {
  for (const attachment of snapshot.attachments) {
    const asset = assets.pathById.get(attachment.id);
    invariant(asset, `attachment ${attachment.id} has no asset path`);
    zip.file(
      recordPath('noteAttachments', attachment.id),
      toJson(serializeNoteAttachment(attachment, asset.path)),
    );
  }
};

const writeNotebookAssetRecords = (zip: JSZip, snapshot: SpaceSnapshot): void => {
  for (const asset of snapshot.writerNotebookAssets) {
    const assetPath = notebookAssetArchivePath(asset);
    zip.file(
      assetPath,
      asset.blob.arrayBuffer().then((buffer) => new Uint8Array(buffer)),
    );
    zip.file(
      recordPath('writerNotebookAssets', asset.id),
      toJson(serializeWriterNotebookAsset(asset, assetPath)),
    );
  }
};

// Media PDFs are canonical-archive-only (not part of the human markdown
// projection): each blob is written to its own asset path and referenced by an
// assetPath on the record, mirroring note attachments.
const writeMediaRecords = (zip: JSZip, snapshot: SpaceSnapshot): void => {
  for (const media of snapshot.media) {
    const path = `assets/media/${media.id}/${slugify(media.name, media.id)}.pdf`;
    zip.file(
      path,
      media.blob.arrayBuffer().then((buf) => new Uint8Array(buf)),
    );
    zip.file(recordPath('media', media.id), toJson(serializeMediaItem(media, path)));
  }
};

// A page can reach this device before the folder list. Export the same unfiled page shown in Writer.
const archivePages = (snapshot: SpaceSnapshot) => {
  const books = new Map(snapshot.writerNotebooks.map((book) => [book.id, book]));
  return snapshot.writerNotebookPages.map((page) => {
    if (!page.folderId) return page;
    const book = books.get(page.notebookId);
    if (!book || book.folders?.some((folder) => folder.id === page.folderId)) return page;
    const unfiled = { ...page };
    delete unfiled.folderId;
    return unfiled;
  });
};

const writeRecords = (
  zip: JSZip,
  snapshot: SpaceSnapshot,
  assets: NoteAssets,
): void => {
  zip.file(`${RECORDS_DIR}/space.json`, toJson(snapshot.space));
  writeTable(zip, 'sections', snapshot.sections);
  writeTable(zip, 'docs', snapshot.docs);
  writeTable(zip, 'notes', snapshot.notes);
  writeAttachmentRecords(zip, snapshot, assets);
  writeMediaRecords(zip, snapshot);
  writeTable(zip, 'pdfAnnotations', snapshot.pdfAnnotations);
  writeTable(zip, 'annotations', snapshot.annotations);
  writeTable(zip, 'citations', snapshot.citations);
  writeTable(zip, 'connections', snapshot.connections);
  writeTable(zip, 'revisions', snapshot.revisions);
  writeTable(zip, 'palettes', snapshot.palettes);
  writeTable(zip, 'writerNotebooks', snapshot.writerNotebooks);
  writeTable(zip, 'writerNotebookPages', archivePages(snapshot));
  writeNotebookAssetRecords(zip, snapshot);
  if (snapshot.docInspectorConfig) {
    zip.file(
      recordPath('docInspectorConfigs', snapshot.docInspectorConfig.spaceId),
      toJson(snapshot.docInspectorConfig),
    );
  }
};

/**
 * Builds a space archive: the human-readable markdown projection plus the
 * canonical per-record JSON layer (records/**) and a manifest. The records
 * layer is what Restore/Import read back; the markdown stays for humans.
 */
export const buildSpaceArchive = async (
  snapshot: SpaceSnapshot,
  when: number = Date.now(),
): Promise<Blob> => {
  const zip = new JSZip();
  const assets = writeMarkdownProjection(zip, snapshot, when);
  writeRecords(zip, snapshot, assets);
  zip.file(MANIFEST_FILENAME, toJson(buildManifest(snapshot, when)));
  return generateZipBlob(zip);
};

export const buildSpaceArchiveFor = async (
  spaceId: string,
  when: number = Date.now(),
): Promise<{ blob: Blob; filename: string; snapshot: SpaceSnapshot }> => {
  const snapshot = await readSpaceSnapshot(spaceId);
  const blob = await buildSpaceArchive(snapshot, when);
  const filename = backupFilename(snapshot.space.name, when);
  return { blob, filename, snapshot };
};
