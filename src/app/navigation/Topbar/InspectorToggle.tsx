import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import {
  IconButton,
  PanelRightIcon,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@dopamindlabs/writer-ui';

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
          icon={PanelRightIcon}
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
