import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { WriteSurface } from '@/features/writing';
import { BrainSpaceCanvas } from '@/features/brain-space';
import { CitationsPane } from '@/features/citations';
import type { Doc } from '@/core/database/schema';
import { isLockedStatus } from '@/features/document-inspector/rules';
import { LIBRARY_PANE, MEDIA_PANE_PREFIX } from './splitPaneConfig';

// Load PDF.js only when the library or a PDF is open.
const MediaLibrarySurface = lazy(() =>
  import('@/features/media-library').then((m) => ({
    default: m.MediaLibrarySurface,
  })),
);

const SplitMediaPane = lazy(() =>
  import('@/features/split-view').then((m) => ({ default: m.SplitMediaPane })),
);

interface SplitRightContentProps {
  readonly spaceId: string;
  readonly spaceName: string | undefined;
  readonly rightIsBrainSpace: boolean;
  readonly rightIsCitations: boolean;
  readonly rightIsLibrary: boolean;
  readonly rightMediaId: string | null;
  readonly rightDoc: Doc | undefined;
  readonly onSetPane: (value: string) => void;
}

export const SplitRightContent = ({
  spaceId,
  spaceName,
  rightIsBrainSpace,
  rightIsCitations,
  rightIsLibrary,
  rightMediaId,
  rightDoc,
  onSetPane,
}: SplitRightContentProps) => {
  const { t } = useTranslation('screens');
  if (rightIsBrainSpace) return <BrainSpaceCanvas spaceId={spaceId} />;
  if (rightMediaId !== null)
    return (
      <Suspense fallback={null}>
        <SplitMediaPane
          spaceId={spaceId}
          mediaId={rightMediaId}
          onBackToLibrary={() => { onSetPane(LIBRARY_PANE); }}
        />
      </Suspense>
    );
  if (rightIsLibrary)
    return (
      <Suspense fallback={null}>
        <div className="h-full min-h-0 overflow-y-auto">
          <MediaLibrarySurface
            spaceId={spaceId}
            onOpenItem={(item) => { onSetPane(`${MEDIA_PANE_PREFIX}${item.id}`); }}
          />
        </div>
      </Suspense>
    );
  if (rightIsCitations) {
    return (
      <CitationsPane spaceId={spaceId} spaceName={spaceName} density="compact" />
    );
  }
  if (rightDoc)
    return (
      <WriteSurface
        doc={rightDoc}
        mode="write"
        locked={isLockedStatus(rightDoc.meta.status)}
      />
    );
  return (
    <div className="flex h-full items-center justify-center text-sm text-ink-3">
      {t('split.pickDoc')}
    </div>
  );
};
