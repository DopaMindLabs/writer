import { useTranslation } from 'react-i18next';
import { Link } from '@/components/ui/Link';
import {
  TypographyH1,
  TypographyLabel,
  TypographyMuted,
} from '@/components/ui/typography';
import { EmptyScreen } from '@/components/ui/EmptyScreen';
import { useIsPhone } from '@/hooks/useIsPhone';
import { routes } from '@/lib/routes';
import { useUI } from '@/store/ui';

export const NotFoundScreen = () => {
  const { t } = useTranslation('screens');
  const isPhone = useIsPhone();
  if (isPhone) return <PhoneNotFound />;
  return (
    <div
      id="main-content"
      tabIndex={-1}
      className="flex h-full items-center justify-center text-ink"
    >
      <div className="text-center">
        <TypographyLabel variant="xs">{t('notFound.code')}</TypographyLabel>
        <TypographyH1 variant="simple" className="mt-2">
          {t('notFound.title')}
        </TypographyH1>
        <TypographyMuted className="mt-2">
          {t('notFound.body')}
        </TypographyMuted>
        <Link to={routes.home()} kind="primary" className="mt-6">
          {t('notFound.goHome')}
        </Link>
      </div>
    </div>
  );
};

const PhoneNotFound = () => {
  const { t } = useTranslation('screens');
  const spaceId = useUI((s) => s.currentSpaceId);
  return (
    <div id="main-content" tabIndex={-1} className="flex h-full bg-paper text-ink">
      <EmptyScreen title={t('notFound.phone.title')} body={t('notFound.phone.body')}>
        <Link to={spaceId ? routes.spaceWrite(spaceId) : routes.home()} kind="primary" className="h-12 w-full">
          {t('notFound.phone.back')}
        </Link>
      </EmptyScreen>
    </div>
  );
};
