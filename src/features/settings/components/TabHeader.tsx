import { useTranslation } from 'react-i18next';
import { PageHeader } from '@dopamindlabs/writer-ui/PageHeader';

interface TabHeaderProps {
  titleKey: string;
  subtitleKey: string;
  breadcrumbKey?: string;
}

export const TabHeader = ({
  titleKey,
  subtitleKey,
  breadcrumbKey = 'settings.breadcrumb',
}: TabHeaderProps) => {
  const { t } = useTranslation('screens');
  return (
    <PageHeader breadcrumb={t(breadcrumbKey)} title={t(titleKey)} subtitle={t(subtitleKey)} />
  );
};
