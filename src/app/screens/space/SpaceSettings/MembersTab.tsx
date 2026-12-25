import { ComingSoon } from '@/features/settings';
import { SpaceMembersPlaceholder } from '@/features/settings/space';

export const MembersTab = () => {
  return (
    <ComingSoon overlay>
      <div data-testid="space-settings-tab-members">
        <SpaceMembersPlaceholder />
      </div>
    </ComingSoon>
  );
};
