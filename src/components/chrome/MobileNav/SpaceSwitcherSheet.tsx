import { useTranslation } from 'react-i18next';
import { Check, Plus, Settings } from '@/components/libs/icons';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Link } from '@/components/ui/Link';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import { useSpaces } from '@/hooks/useSpaces';
import { routes } from '@/lib/routes';

interface SpaceSwitcherSheetProps {
  spaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SpaceSwitcherSheet = ({ spaceId, open, onOpenChange }: SpaceSwitcherSheetProps) => {
  const { t } = useTranslation('chrome');
  const spaces = useSpaces();
  const current = spaces.find((s) => s.id === spaceId);
  const close = () => { onOpenChange(false); };
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('spaceSwitcher.title')}
      data-testid="space-switcher-sheet"
    >
      <ul>
        {spaces.map((space) => (
          <li key={space.id}>
            <Link
              to={routes.spaceWrite(space.id)}
              onClick={close}
              aria-current={space.id === spaceId ? 'true' : undefined}
              data-testid={`space-switcher-${space.id}`}
              className={sheetRow}
            >
              <span className="min-w-0 flex-1 truncate">{space.name}</span>
              {space.id === spaceId && <Check aria-hidden />}
            </Link>
          </li>
        ))}
        <li>
          <Link to={routes.templates()} onClick={close} className={sheetRow}>
            <Plus aria-hidden />
            {t('spaceSwitcher.newSpace')}
          </Link>
        </li>
        {current && (
          <li className="[&>a]:border-b-0">
            <Link to={routes.spaceSettings(spaceId)} onClick={close} className={sheetRow}>
              <Settings aria-hidden />
              <span className="min-w-0 truncate">
                {t('spaceSwitcher.settings', { name: current.name })}
              </span>
            </Link>
          </li>
        )}
      </ul>
    </BottomSheet>
  );
};
