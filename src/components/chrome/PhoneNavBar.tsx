import type { MouseEvent, ReactNode } from 'react';
import { ArrowLeft } from '@/components/libs/icons';
import { Link } from '@/components/ui/Link';

interface PhoneNavBarProps {
  title: string;
  backTo: string;
  backLabel: string;
  onBack?: (e: MouseEvent) => void;
  trailing?: ReactNode;
  'data-testid'?: string;
}

/** The phone header for pages one step inside something: a way back, and where you are. */
export const PhoneNavBar = ({
  title,
  backTo,
  backLabel,
  onBack,
  trailing,
  'data-testid': testId,
}: PhoneNavBarProps) => (
  <div className="flex h-[calc(3.25rem+env(safe-area-inset-top))] shrink-0 items-center gap-1 border-b border-rule bg-paper px-1 pt-[env(safe-area-inset-top)]">
    <Link
      to={backTo}
      onClick={onBack}
      aria-label={backLabel}
      data-testid={testId}
      className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
    >
      <ArrowLeft className="h-5 w-5" aria-hidden />
    </Link>
    <div className="min-w-0 flex-1 truncate font-serif text-[17px] font-medium">{title}</div>
    {trailing}
  </div>
);
