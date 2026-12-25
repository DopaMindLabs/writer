import type { RefObject, Dispatch, SetStateAction, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import { appLogger } from '@/lib/appLogger';
import { currentPrincipal } from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';
import {
  parseBibtexFile,
  importCitations,
  serializeCitationsToBibtex,
} from '@/features/citations/utils/bibtex';

interface ImportActionsDeps {
  spaceId: string;
  spaceName: string | undefined;
  fileInputRef: RefObject<HTMLInputElement | null>;
  setStatus: Dispatch<SetStateAction<string | null>>;
}

export const useImportActions = ({
  spaceId,
  spaceName,
  fileInputRef,
  setStatus,
}: ImportActionsDeps) => {
  const downloadBlob = useFileDownload();
  const { t } = useTranslation('screens');

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(t('citations.parsing', { name: file.name }));
    try {
      const parsed = await parseBibtexFile(file, spaceId, await currentPrincipal());
      const { added, skipped } = await importCitations(parsed);
      const addedPlural = added === 1 ? '' : 's';
      const skippedSuffix =
        skipped > 0
          ? t('citations.skippedSuffix', {
              skipped,
              skippedPlural: skipped === 1 ? '' : 's',
            })
          : '';
      setStatus(
        t('citations.imported', {
          added,
          addedPlural,
          skippedSuffix,
        }),
      );
    } catch (err) {
      appLogger.error(err);
      setStatus(
        t('citations.failed', {
          message:
            err instanceof Error ? err.message : t('citations.unknownError'),
        }),
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExport = async () => {
    // Wrapped query path + in-memory sort — a `sortBy` cursor read would bypass
    // the encryption middleware and export sealed rows raw.
    const rows = await db.citations.where('spaceId').equals(spaceId).toArray();
    const all = rows.sort((a, b) => a.year - b.year);
    const bib = serializeCitationsToBibtex(all);
    const blob = new Blob([bib], { type: 'application/x-bibtex' });
    await downloadBlob(blob, `${spaceName ?? 'space'}-citations.bib`);
  };

  return { handleFile, handleExport };
};
