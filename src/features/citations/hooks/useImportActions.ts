import type { RefObject, Dispatch, SetStateAction, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { listCitations } from '@/features/citations/repositories/citationQueries';
import { importCitations } from '@/features/citations/repositories/citationRepository';
import { parseBibtexFile, serializeCitationsToBibtex } from '@/features/citations/utils/bibtex';
import { appLogger } from '@/core/logging/appLogger';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';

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
      const parsed = await parseBibtexFile(file, spaceId);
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
    const all = await listCitations(spaceId);
    const bib = serializeCitationsToBibtex(all);
    const blob = new Blob([bib], { type: 'application/x-bibtex' });
    await downloadBlob(blob, `${spaceName ?? 'space'}-citations.bib`);
  };

  return { handleFile, handleExport };
};
