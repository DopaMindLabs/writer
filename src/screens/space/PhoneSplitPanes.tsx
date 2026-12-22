import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from '@/components/libs/icons';
import { Link } from '@/components/ui/Link';
import { cn } from '@/lib/utils';
import type { SplitPanesProps } from './Split.types';

type Side = 'left' | 'right';

interface SideButtonProps {
  name: string;
  active: boolean;
  onSelect: () => void;
  'data-testid': string;
}

const SideButton = ({ name, active, onSelect, 'data-testid': testId }: SideButtonProps) => (
  <button
    type="button"
    aria-pressed={active}
    data-testid={testId}
    onClick={onSelect}
    className={cn(
      'min-w-0 flex-1 truncate px-2 text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
      active ? 'bg-ink font-medium text-paper' : 'text-ink',
    )}
  >
    {name}
  </button>
);

/** Stays laid out while hidden, so each side keeps its scroll position and caret. */
const SidePane = ({ active, children }: { active: boolean; children: ReactNode }) => (
  <section
    inert={!active}
    className={cn('absolute inset-0 flex min-w-0 flex-col', !active && 'invisible')}
  >
    {children}
  </section>
);

/** Two sides do not fit on a phone: one shows at a time, and a tap swaps them. */
export const PhoneSplitPanes = ({
  backTo,
  leftName,
  rightName,
  leftContent,
  rightHeader,
  rightContent,
  aside,
}: SplitPanesProps) => {
  const { t } = useTranslation('screens');
  const [side, setSide] = useState<Side>('left');
  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b border-rule pb-1 pl-1 pr-3 pt-[calc(0.25rem+env(safe-area-inset-top))]">
        <Link
          to={backTo}
          aria-label={t('split.leave')}
          className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-3"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <div role="group" aria-label={t('split.sides')} className="flex h-11 min-w-0 flex-1 border border-ink">
          <SideButton name={leftName} active={side === 'left'} onSelect={() => { setSide('left'); }} data-testid="split-side-left" />
          <SideButton name={rightName} active={side === 'right'} onSelect={() => { setSide('right'); }} data-testid="split-side-right" />
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <SidePane active={side === 'left'}>{leftContent}</SidePane>
        <SidePane active={side === 'right'}>
          <div className="flex shrink-0 items-center gap-2 border-b border-rule px-5">{rightHeader}</div>
          <div className="min-h-0 flex-1 overflow-hidden">{rightContent}</div>
        </SidePane>
      </div>
      {aside}
    </main>
  );
};
