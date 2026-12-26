import { ComingSoon } from '@/features/settings';
import { SpaceSharingPlaceholder } from '@/features/settings/space';

export const SharingTab = () => {
  return (
    <ComingSoon overlay>
      <div data-testid="space-settings-tab-sharing">
        <SpaceSharingPlaceholder />
      </div>
    </ComingSoon>
  );
};
