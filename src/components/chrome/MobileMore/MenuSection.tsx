import { useTranslation } from 'react-i18next';
import { routes } from '@/lib/routes';
import { sheetAppMenuLinks } from '@/components/chrome/QuickSettings/appMenuLinks';
import { MenuGroup } from './MenuGroup';
import { MoreItem } from './MoreItem';
import { ExternalMoreItem } from './ExternalMoreItem';

export const MenuSection = ({
  spaceId,
}: {
  spaceId: string | null;
}) => {
  const { t } = useTranslation(['chrome', 'common']);
  return (
    <div className="pb-2">
      {spaceId && (
        <MenuGroup label={t('mobileMore.groupSpace')}>
          <MoreItem
            to={routes.spaceSettings(spaceId)}
            label={t('mobileMore.spaceSettings')}
          />
        </MenuGroup>
      )}
      <MenuGroup label={t('mobileMore.groupApp')}>
        {sheetAppMenuLinks().map((link) =>
          link.external ? (
            <ExternalMoreItem
              key={link.id}
              href={link.href}
              label={t(link.labelKey)}
            />
          ) : (
            <MoreItem key={link.id} to={link.href} label={t(link.labelKey)} />
          ),
        )}
      </MenuGroup>
    </div>
  );
};
