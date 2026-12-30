import { useTranslation } from 'react-i18next';
import { ArrowRightIcon, Icon } from '@dopamindlabs/writer-ui';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';

export const AllFeaturesLink = () => {
  const { t } = useTranslation('help');
  return (
    <Link
      to={routes.helpArticle('features')}
      data-testid="help-all-features"
      className="group mt-8 flex items-center justify-between gap-3 border border-rule bg-paper-2 px-4 py-3 hover:border-ink"
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-ink">
          {t('allFeatures.title')}
        </span>
        <span className="mt-0.5 block text-[13px] text-ink-3">
          {t('allFeatures.subtitle')}
        </span>
      </span>
      <Icon icon={ArrowRightIcon} className="shrink-0 text-ink-3 group-hover:text-ink" />
    </Link>
  );
};
