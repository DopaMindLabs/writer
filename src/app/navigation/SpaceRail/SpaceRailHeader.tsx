import { useTranslation } from 'react-i18next';
import { routes } from '@/app/routes/routes';
import { APP_VERSION_LABEL } from '@/core/config/version';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const SpaceRailHeader = () => {
  const { t } = useTranslation('screens');
  const { t: tCommon } = useTranslation('common');
  return (
    <>
      <Link
        to={routes.home()}
        aria-label={tCommon('home')}
        className="mb-1 flex h-7 w-7 items-center justify-center font-serif text-lg leading-none tracking-tight text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
      >
        L
      </Link>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="mb-2.5 max-w-full cursor-help border border-info-base bg-info-bg px-1 py-0.5 text-center font-sans text-[12px] leading-tight text-info"
          >
            {APP_VERSION_LABEL}
          </span>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-[220px]">
          <div className="font-medium">{t('home.warningTitle')}</div>
          <div className="mt-0.5 text-[12px] opacity-80">
            {t('home.warningBody')}
          </div>
          <Eyebrow tone="inherit" className="mt-1 opacity-80">
            {t('home.versionLine', { version: APP_VERSION_LABEL })}
          </Eyebrow>
        </TooltipContent>
      </Tooltip>
    </>
  );
};
