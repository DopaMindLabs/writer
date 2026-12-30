import { useTranslation } from 'react-i18next';
import { StatusBadge, Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui';
import { APP_VERSION_LABEL } from '@/core/config/version';
import { SyncStatusChip } from './SyncStatusChip';

export const HomeStatus = () => {
  const { t } = useTranslation(['screens', 'common']);
  return (
    <div className="mt-10 flex flex-wrap items-center justify-end gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <StatusBadge
            kind="info"
            glyph={false}
            tabIndex={0}
            data-testid="home-version-chip"
            className="cursor-help py-0.5"
          >
            {APP_VERSION_LABEL}
          </StatusBadge>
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
