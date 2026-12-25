import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { cn } from '@dopamindlabs/writer-ui/cn';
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
        <span
          tabIndex={0}
          data-testid="home-sync-chip"
          className={cn(
            'cursor-help border px-1.5 py-0.5 font-sans text-[12px]',
            enabled
              ? 'border-success-base bg-success-bg text-success'
              : 'border-warning-base bg-warning-bg text-warning',
          )}
        >
          {enabled ? t('home.syncOnChip') : t('home.syncOffChip')}
        </span>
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
