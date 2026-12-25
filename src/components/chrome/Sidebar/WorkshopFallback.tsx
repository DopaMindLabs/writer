import { useTranslation } from 'react-i18next';
import { SectionLabel } from '@dopamindlabs/writer-ui/SectionLabel';
import { WorkshopLinks } from '@/components/chrome/WorkshopLinks';

export const WorkshopFallback = ({
  spaceId,
  onBrainSpace,
  onMediaLibrary,
  notesCount,
}: {
  spaceId: string;
  onBrainSpace: boolean;
  onMediaLibrary: boolean;
  notesCount: number;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      data-testid="sidebar-workshop-fallback"
      className="mt-4 border-t border-rule pt-2"
    >
      <SectionLabel
        size={9}
        tone="ink4"
        data-testid="sidebar-workshop-fallback-label"
        className="px-5 pb-1 pt-2"
      >
        {t('sidebar.workshop')}
      </SectionLabel>
      <WorkshopLinks
        spaceId={spaceId}
        onBrainSpace={onBrainSpace}
        onMediaLibrary={onMediaLibrary}
        notesCount={notesCount}
      />
    </div>
  );
};
