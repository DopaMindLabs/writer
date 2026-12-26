import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface CitationsTriggerProps {
  spaceId: string;
  focus: boolean;
  onCitations: boolean;
}

export const CitationsTrigger = ({
  spaceId,
  focus,
  onCitations,
}: CitationsTriggerProps) => {
  const { t } = useTranslation('chrome');
  const openCitationsDrawer = useUI((s) => s.openCitationsDrawer);

  const citeContent = focus ? (
    <Icon icon="cite" />
  ) : (
    <span>{t('topbar.citations')}</span>
  );
  const citeBaseClass = focus
    ? 'hidden h-7 w-7 items-center justify-center transition-colors md:inline-flex'
    : 'hidden items-center px-2 py-1 font-sans text-[12px] transition-colors md:inline-flex';
  const citeRestClass = onCitations
    ? 'text-ink hover:bg-paper-2'
    : 'text-ink-3 hover:bg-paper-2 hover:text-ink';

  const trigger = onCitations ? (
    <Link
      to={routes.citations(spaceId)}
      data-tour="tour-topbar-citations"
      data-testid="topbar-citations"
      aria-label={t('topbar.citations')}
      className={cn(citeBaseClass, citeRestClass)}
    >
      {citeContent}
    </Link>
  ) : (
    <ButtonBase
      onClick={() => { openCitationsDrawer(); }}
      data-tour="tour-topbar-citations"
      data-testid="topbar-citations"
      aria-label={t('topbar.citations')}
      className={cn(citeBaseClass, citeRestClass)}
    >
      {citeContent}
    </ButtonBase>
  );

  if (!focus) return trigger;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent side="bottom">{t('topbar.citations')}</TooltipContent>
    </Tooltip>
  );
};
