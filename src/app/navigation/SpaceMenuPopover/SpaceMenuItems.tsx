import { useTranslation } from 'react-i18next';
import { useBackups } from '@/features/backups';
import type { Space } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';
import { ComingSoon } from '@/features/settings';
import { PopoverMenuItem } from '@dopamindlabs/writer-ui/PopoverMenuItem';
import { MenuDivider } from '@dopamindlabs/writer-ui/MenuDivider';

interface SpaceMenuItemsProps {
  space: Space;
  onRename: () => void;
  backups: ReturnType<typeof useBackups>;
  exporting: boolean;
  onExport: () => void;
}

export const SpaceMenuItems = ({
  space,
  onRename,
  backups,
  exporting,
  onExport,
}: SpaceMenuItemsProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="pt-1">
      <PopoverMenuItem onClick={onRename} testId="space-menu-popover-rename">
        {t('spaceMenu.rename')}
      </PopoverMenuItem>
      <PopoverMenuItem
        href={routes.spaceSettings(space.id)}
        testId="space-menu-popover-settings"
      >
        {t('spaceMenu.settings')}
      </PopoverMenuItem>
      <PopoverMenuItem
        href={`${routes.spaceSettings(space.id)}?tab=backups`}
        badge={backups.length > 0 ? backups.length : undefined}
        testId="space-menu-popover-backups"
      >
        {t('spaceMenu.backups')}
      </PopoverMenuItem>

      <ComingSoon hint={t('spaceMenu.members')} side="right" className="w-full">
        <PopoverMenuItem disabled testId="space-menu-popover-members">
          {t('spaceMenu.members')}
        </PopoverMenuItem>
      </ComingSoon>

      <PopoverMenuItem onClick={onExport} testId="space-menu-popover-export">
        {exporting ? t('spaceMenu.exporting') : t('spaceMenu.export')}
      </PopoverMenuItem>

      <MenuDivider />

      <ComingSoon hint={t('spaceMenu.duplicate')} side="right" className="w-full">
        <PopoverMenuItem disabled muted testId="space-menu-popover-duplicate">
          {t('spaceMenu.duplicate')}
        </PopoverMenuItem>
      </ComingSoon>

      <PopoverMenuItem
        href={`${routes.spaceSettings(space.id)}?tab=danger`}
        danger
        testId="space-menu-popover-delete"
      >
        {t('spaceMenu.delete')}
      </PopoverMenuItem>
    </div>
  );
};
