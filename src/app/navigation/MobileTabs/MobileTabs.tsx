import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MobileTabBar } from '@dopamindlabs/writer-ui/MobileTabBar';
import { useTabItems, type MobileTabsProps } from './useTabItems';

export const MobileTabs = ({ spaceId, docId }: MobileTabsProps) => {
  const { t } = useTranslation('chrome');
  const location = useLocation();
  const items = useTabItems({ spaceId, docId });

  return (
    <MobileTabBar
      testId="mobile-tabs"
      label={t('mobileTabs.write')}
      items={items.map((item) => ({
        key: item.key,
        icon: item.icon,
        label: t(`mobileTabs.${item.key}`),
        active: item.match?.(location.pathname) ?? false,
        href: item.href,
        onClick: item.onClick,
      }))}
    />
  );
};
