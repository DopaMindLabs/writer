import { useTranslation } from 'react-i18next';
import { StatusGlyph } from '@dopamindlabs/writer-ui/StatusGlyph';

export const BackupsStatus = ({
  snapshotError,
  restoreError,
  restored,
}: {
  snapshotError: string | null;
  restoreError: string | null;
  restored: boolean;
}) => {
  const { t } = useTranslation('screens');
  return (
    <>
      {snapshotError && (
        <StatusGlyph kind="error" role="alert" className="mt-3">
          {t('settings.space.backups.snapshotFailed', { message: snapshotError })}
        </StatusGlyph>
      )}
      {restoreError && (
        <StatusGlyph kind="error" role="alert" className="mt-3">
          {t('settings.space.backups.restoreFailed', { message: restoreError })}
        </StatusGlyph>
      )}
      <div role="status" aria-live="polite">
        {restored && (
          <StatusGlyph kind="success" className="mt-3">
            {t('settings.space.backups.restored')}
          </StatusGlyph>
        )}
      </div>
    </>
  );
};
