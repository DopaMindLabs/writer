import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import { Tooltip, TooltipContent, TooltipTrigger } from '@dopamindlabs/writer-ui/tooltip';
import { IconButton } from '@dopamindlabs/writer-ui/icon';

export const InspectorToggle = () => {
  const { t } = useTranslation('chrome');
  const inspectorMode = useUI((s) => s.inspectorMode);
  const toggleInspector = useUI((s) => s.toggleInspector);
  const inspectorOpen = inspectorMode !== 'none';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton
          data-testid="topbar-inspector-toggle"
          icon="panels"
          label={t('topbar.inspector')}
          active={inspectorOpen}
          strokeWidth={inspectorOpen ? 2.6 : 2}
          onClick={toggleInspector}
          className="hidden md:inline-flex"
        />
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {t('topbar.inspector')}
      </TooltipContent>
    </Tooltip>
  );
};
