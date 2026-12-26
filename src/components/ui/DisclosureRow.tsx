import { useId, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from '@/components/libs/icons';
import { Button } from './Button';
import { Icon } from './icon';

interface DisclosureRowProps {
  readonly label: string;
  readonly expanded: boolean;
  readonly count?: number;
  readonly description?: string;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly onToggle: () => void;
  readonly onDoubleClick?: () => void;
}

export const DisclosureRow = ({
  label, expanded, count, description, actions, children, onToggle, onDoubleClick,
}: DisclosureRowProps) => {
  const panel = useId();
  const hint = useId();
  return (
    <>
      <div className="disclosure-row relative flex items-center pr-1.5 text-ink-3 focus-within:bg-rule-s focus-within:text-ink hover:bg-rule-s hover:text-ink has-[[data-state=open]]:bg-rule-s has-[[data-state=open]]:text-ink">
        <Button kind="bare" size="none" aria-expanded={expanded} aria-controls={panel}
          aria-describedby={description ? hint : undefined}
          className="h-7 min-w-0 flex-1 justify-start gap-1.5 pl-4 text-xs focus-visible:ring-inset"
          onClick={onToggle} onDoubleClick={onDoubleClick}>
          <Icon icon={expanded ? ChevronDown : ChevronRight} size="xs" className="shrink-0 text-ink-3" />
          <span className="truncate">{label}</span>
          {!expanded && count !== undefined && <span aria-hidden className="disclosure-count pointer-events-none absolute right-3 font-sans text-xs tracking-normal font-normal text-ink-3">
            {count}
          </span>}
        </Button>
        {description && <span id={hint} className="sr-only">{description}</span>}
        {actions && <div className="disclosure-actions flex shrink-0">{actions}</div>}
      </div>
      <div id={panel} hidden={!expanded}>{expanded && children}</div>
    </>
  );
};
