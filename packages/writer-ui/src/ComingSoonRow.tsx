import { HelpCircle } from './icons';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { Checkbox } from './Checkbox';
import { IconButton } from './icon';
import { SettingRow } from './SettingRow';
import { ComingSoonBadge } from './ComingSoonBadge';

export interface ComingSoonRowProps {
  readonly label: string;
  readonly hint?: string;
  readonly tooltip: string;
  readonly helpLabel: string;
  readonly badgeLabel: string;
}

export const ComingSoonRow = ({
  label,
  hint,
  tooltip,
  helpLabel,
  badgeLabel,
}: ComingSoonRowProps) => {
  return (
    <SettingRow
      data-testid="coming-soon-row"
      label={label}
      hint={hint}
      disabled
    >
      <div className="flex items-center gap-3">
        <Checkbox
          data-testid="coming-soon-row-checkbox"
          disabled
          aria-disabled="true"
          aria-label={label}
        />
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButton
              data-testid="coming-soon-row-help"
              icon={HelpCircle}
              label={helpLabel}
              className="h-5 w-5"
            />
          </TooltipTrigger>
          <TooltipContent
            data-testid="coming-soon-row-tooltip"
            side="top"
            className="max-w-xs"
          >
            {tooltip}
          </TooltipContent>
        </Tooltip>
        <ComingSoonBadge label={badgeLabel} />
      </div>
    </SettingRow>
  );
};
