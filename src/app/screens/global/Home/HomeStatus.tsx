import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { APP_VERSION_LABEL } from '@/core/config/version';
import { SyncStatusChip } from './SyncStatusChip';

export const HomeStatus = () => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <div className="mt-10 flex flex-wrap items-center justify-end gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            data-testid="home-version-chip"
            className="cursor-help border border-info-base bg-info-bg px-1.5 py-0.5 font-sans text-[12px] text-info"
          >
            {APP_VERSION_LABEL}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[220px]">
          <div className="font-medium">{t('home.warningTitle')}</div>
          <div className="mt-0.5 text-[12px] opacity-80">
            {t('home.versionLine', { version: APP_VERSION_LABEL })}
          </div>
        </TooltipContent>
      </Tooltip>
      <SyncStatusChip />
    </div>
  );
};
