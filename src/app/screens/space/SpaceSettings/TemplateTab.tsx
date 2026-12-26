import { ComingSoon } from '@/features/settings';
import { SpaceTemplatePlaceholder } from '@/features/settings/space';

export const TemplateTab = () => {
  return (
    <ComingSoon overlay>
      <div data-testid="space-settings-tab-template">
        <SpaceTemplatePlaceholder />
      </div>
    </ComingSoon>
  );
};
