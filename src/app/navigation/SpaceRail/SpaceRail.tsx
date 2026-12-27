import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { useSpaces } from '@/features/spaces';
import { routes } from '@/app/routes/routes';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { SpaceRailHeader } from './SpaceRailHeader';
import { SpaceRailTile } from './SpaceRailTile';
import { SpaceRailSettings } from './SpaceRailSettings';

interface SpaceRailProps {
  activeSpaceId: string | null;
}

export const SpaceRail = ({ activeSpaceId }: SpaceRailProps) => {
  const spaces = useSpaces();
  const { t } = useTranslation('chrome');

  return (
    <aside
      aria-label={t('spaceRail.landmarkLabel')}
      className="flex w-14 shrink-0 flex-col items-center gap-1 border-r border-rule bg-paper-2 py-3.5"
    >
      <SpaceRailHeader />
      {spaces.map((w) => (
        <SpaceRailTile
          key={w.id}
          space={w}
          isActive={w.id === activeSpaceId}
        />
      ))}
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to={routes.templates()}
            className="flex h-9 w-9 items-center justify-center rounded-md text-ink-3 hover:bg-paper hover:text-ink-2"
            aria-label={t('spaceRail.createSpace')}
          >
            <Icon icon="add" size="md" />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{t('spaceRail.createSpace')}</TooltipContent>
      </Tooltip>
      <div className="flex-1" />
      <SpaceRailSettings />
    </aside>
  );
};
