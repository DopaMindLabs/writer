import { cn, HelpIcon, Icon } from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';

export interface LearnMoreProps {
  readonly slug: string;
  readonly anchor?: string;
  readonly label?: string;
  readonly className?: string;
}

export const LearnMore = ({ slug, anchor, label, className }: LearnMoreProps) => {
  const { t } = useTranslation('common');
  return (
    <Link
      to={routes.helpArticle(slug, anchor)}
      data-testid="learn-more"
      className={cn(
        'inline-flex items-center gap-1 text-[12px] text-ink-3 underline decoration-rule underline-offset-2 hover:text-ink hover:decoration-ink',
        className,
      )}
    >
      <Icon icon={HelpIcon} size="xs" />
      {label ?? t('help')}
    </Link>
  );
};
