import { useTranslation } from 'react-i18next';
import { StatusBadge, Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui';
import { useSyncFolder } from '@/core/sync/folder-sync/useSyncFolder';

/**
 * Data-safety chip beside the version chip: warns while no sync folder is
 * connected, flips to a success state once folder sync is on. Separate from
 * the version chip so the by-design alpha tag isn't conflated with the
 * fixable backups warning.
 */
export const SyncStatusChip = () => {
  const { t } = useTranslation('screens');
  const { folderName } = useSyncFolder();
  const enabled = folderName !== null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <StatusBadge
          kind={enabled ? 'success' : 'warning'}
          glyph={false}
          tabIndex={0}
          data-testid="home-sync-chip"
          className="cursor-help py-0.5"
        >
          {enabled ? t('home.syncOnChip') : t('home.syncOffChip')}
        </StatusBadge>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[220px]">
        <div className="font-medium">
          {enabled ? t('home.syncOnTitle') : t('home.warningTitle')}
        </div>
        <div className="mt-0.5 text-[12px] opacity-80">
          {enabled
            ? t('home.syncOnBody', { folder: folderName })
            : t('home.warningBody')}
        </div>
      </TooltipContent>
    </Tooltip>
  );
};
