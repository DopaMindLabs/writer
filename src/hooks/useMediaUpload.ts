import { useConnection } from '@dopamindlabs/writer-pdf/zotero-ui';
import { research } from '@/lib/media/research';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addMediaItem, validatePdfFile } from '@/lib/media';
import type { MediaItem } from '@/db/schema';

export interface MediaUpload {
  choice?: { remaining: number; file: File; local: () => Promise<void>; next: () => void };
  busy: boolean;
  rejected: string[];
  uploadFiles: (files: File[]) => void;
  dismissRejected: () => void;
}

/**
 * Owns the upload side-effect for the media library: validates each picked
 * file through the media facade, adds the accepted ones, and collects
 * per-file rejection messages. Keeps `MediaUploadButton` purely presentational.
 *
 * @param onUploaded called with each accepted item — lets the picker dialog
 * select a freshly uploaded PDF without re-querying.
 */
const useLocalUpload = (spaceId: string, onUploaded?: (item: MediaItem) => void) => {
  const { t } = useTranslation('screens');
  const [busy, setBusy] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);

  const uploadLocal = useCallback(
    (files: File[]) => {
      const run = async () => {
        setBusy(true);
        setRejected([]);
        const failures: string[] = [];
        try {
          for (const file of files) {
            let item: MediaItem;
            try {
              const result = await validatePdfFile(file);
              if (!result.ok) {
                failures.push(t(`mediaLibrary.upload.reason.${result.reason}`, { name: file.name }));
                continue;
              }
              item = await addMediaItem({
                spaceId,
                name: file.name,
                blob: file,
                pageCount: result.pageCount,
              });
            } catch {
              failures.push(t('mediaLibrary.upload.reason.failed', { name: file.name }));
              continue;
            }
            onUploaded?.(item);
          }
        } finally {
          setRejected(failures);
          setBusy(false);
        }
      };
      return run();
    },
    [spaceId, t, onUploaded],
  );

  const dismissRejected = useCallback(() => {
    setRejected([]);
  }, []);

  return { busy, rejected, dismissRejected, uploadLocal };
};
export const useMediaUpload = (spaceId: string, onUploaded?: (item: MediaItem) => void): MediaUpload => {
  const { busy, rejected, dismissRejected, uploadLocal } = useLocalUpload(spaceId, onUploaded);
  const { client } = useConnection(research);
  const [batch, queue] = useState<{ client: typeof client; spaceId: string; files: File[] }>();
  const files = batch && batch.client === client && batch.spaceId === spaceId ? batch.files : [];
  const next = () => {
    queue({ client, spaceId, files: files.slice(1) });
  };
  const choice =
    files.length && client
      ? {
          remaining: files.length,
          file: files[0],
          local: async () => {
            await uploadLocal([files[0]]);
            next();
          },
          next,
        }
      : undefined;
  const uploadFiles = useCallback(
    (selected: File[]) => {
      if (client) queue({ client, spaceId, files: selected });
      else void uploadLocal(selected);
    },
    [client, spaceId, uploadLocal],
  );
  return { busy, rejected, uploadFiles, dismissRejected, choice };
};
