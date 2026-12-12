import { useCallback, useState, type PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { FileDownloadContext } from '@/lib/fileDownloadContext';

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
        <InlineBanner
          role="alert"
          kind="error"
          className="fixed inset-x-4 bottom-4 z-[100]"
          dismissible
          onDismiss={() => { setFailed(false); }}
        >
          {t('exportError')}
        </InlineBanner>
      )}
    </FileDownloadContext.Provider>
  );
};
