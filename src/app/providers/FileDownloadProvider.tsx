import { useCallback, useState, type PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { InlineBanner } from '@dopamindlabs/writer-ui/InlineBanner';
import { NoticeDock } from '@dopamindlabs/writer-ui/NoticeDock';
import { FileDownloadContext } from '@/shared/utils/files/fileDownloadContext';

interface FileDownloadProps {
  save: (blob: Blob, filename: string) => Promise<boolean>;
}

export const FileDownloadProvider = ({ save, children }: PropsWithChildren<FileDownloadProps>) => {
  const { t } = useTranslation('app');
  const [failed, setFailed] = useState(false);
  const download = useCallback(async (blob: Blob, filename: string) => {
    setFailed(false);
    try {
      // Both Save and Cancel complete normally. Only a failed write needs an alert.
      await save(blob, filename);
    } catch {
      setFailed(true);
    }
  }, [save]);

  return (
    <FileDownloadContext.Provider value={download}>
      {children}
      {failed && (
        <NoticeDock>
          <InlineBanner
            role="alert"
            kind="error"
            dismissible
            dismissLabel={t('common:dismiss')}
            onDismiss={() => { setFailed(false); }}
          >
            {t('exportError')}
          </InlineBanner>
        </NoticeDock>
      )}
    </FileDownloadContext.Provider>
  );
};
