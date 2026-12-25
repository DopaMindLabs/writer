import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { useSections } from '@/features/documents/hooks/useDocuments';
import { useNotes } from '@/features/brain-space/hooks/useNotes';
import { cn } from '@dopamindlabs/writer-ui/cn';
import type { SidebarProps } from './Sidebar.types';
import { inferModeSuffix } from './sidebarHelpers';
import { SpaceHeader } from './SpaceHeader';
import { SidebarNav } from './SidebarNav';

export const Sidebar = ({ spaceId, activeDocId, className }: SidebarProps) => {
  const { t } = useTranslation('chrome');
  const space = useSpace(spaceId);
  const sections = useSections(spaceId) ?? [];
  const notes = useNotes(spaceId);
  const location = useLocation();
  const modeSuffix = inferModeSuffix(location.pathname);
  const onBrainSpace = location.pathname.endsWith('/brain-space');
  const onMediaLibrary = location.pathname.endsWith('/library');

  return (
    <aside
      aria-label={t('sidebar.landmarkLabel')}
      className={cn(
        'flex w-56 shrink-0 flex-col border-r border-rule bg-paper-2',
        className,
      )}
    >
      <SpaceHeader spaceId={spaceId} space={space} />
      <SidebarNav
        spaceId={spaceId}
        activeDocId={activeDocId}
        sections={sections}
        notesCount={notes.length}
        onBrainSpace={onBrainSpace}
        onMediaLibrary={onMediaLibrary}
        modeSuffix={modeSuffix}
        space={space}
      />
    </aside>
  );
};
