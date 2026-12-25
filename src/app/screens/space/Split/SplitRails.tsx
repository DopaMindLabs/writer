import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { FocusRail } from '@/app/navigation/FocusRail';

export const SplitRails = ({
  spaceId,
  docId,
  focus,
}: {
  spaceId: string;
  docId: string;
  focus: boolean;
}) => (
  <div className="hidden md:contents">
    {focus ? (
      <FocusRail activeSpaceId={spaceId} />
    ) : (
      <>
        <SpaceRail activeSpaceId={spaceId} />
        <Sidebar spaceId={spaceId} activeDocId={docId} />
      </>
    )}
  </div>
);
