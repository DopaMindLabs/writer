import { Icon, SearchIcon } from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { ComingSoon } from '@/features/settings';
import { ModeTabs } from '@/app/navigation/ModeToggle/ModeTabs';
import type { TopbarToolsProps } from './Topbar.types';

export const TopbarLeftTools = ({
  spaceId,
  docId,
  mode,
  fallbackDocId,
  focus,
  onCitations,
}: TopbarToolsProps) => {
  const { t } = useTranslation('chrome');
  return (
    <>
      {!onCitations && (
        <div
          data-tour="tour-topbar-modes"
          className="hidden items-center md:inline-flex"
        >
          <ModeTabs
            mode={mode}
            spaceId={spaceId}
            docId={docId}
            fallbackDocId={fallbackDocId}
          />
        </div>
      )}
      {!focus && !onCitations && (
        <span className="hidden h-3.5 w-px bg-rule md:inline-block" aria-hidden />
      )}
      {!focus && (
        <ComingSoon hint={t('topbar.findInDoc')} side="bottom" className="hidden md:inline-flex">
          <span
            aria-label={t('topbar.findInDoc')}
            className="inline-flex h-7 w-7 items-center justify-center text-ink-3"
          >
            <Icon icon={SearchIcon} />
          </span>
        </ComingSoon>
      )}
    </>
  );
};
