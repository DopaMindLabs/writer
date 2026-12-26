import { useTranslation } from 'react-i18next';
import { routes } from '@/app/routes/routes';
import { sheetAppMenuLinks } from '@/app/navigation/QuickSettings/appMenuLinks';
import { SheetMenuGroup } from '@dopamindlabs/writer-ui/SheetMenuGroup';
import { InspectorItem } from './InspectorItem';
import { SheetMenuLink } from '@dopamindlabs/writer-ui/SheetMenuLink';

export const MenuSection = ({
  spaceId,
  docId,
}: {
  spaceId: string | null;
  docId: string | null;
}) => {
  const { t } = useTranslation(['chrome', 'common']);
  return (
    <div className="px-4 pb-3 pt-4">
      {docId && (
        <SheetMenuGroup label={t('mobileMore.groupDoc')}>
          <InspectorItem />
        </SheetMenuGroup>
      )}
      {spaceId && (
        <SheetMenuGroup label={t('mobileMore.groupSpace')}>
          <SheetMenuLink
            to={routes.spaceSettings(spaceId)}
            label={t('mobileMore.spaceSettings')}
          />
        </SheetMenuGroup>
      )}
      <SheetMenuGroup label={t('mobileMore.groupApp')}>
        {sheetAppMenuLinks().map((link) =>
          link.external ? (
            <SheetMenuLink
              key={link.id}
              href={link.href}
              label={t(link.labelKey)}
            />
          ) : (
            <SheetMenuLink key={link.id} to={link.href} label={t(link.labelKey)} />
          ),
        )}
      </SheetMenuGroup>
    </div>
  );
};
