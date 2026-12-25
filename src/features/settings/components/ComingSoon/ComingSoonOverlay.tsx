import type { ReactNode } from 'react';
import { ComingSoonBadge } from '@/features/settings/components/ComingSoonBadge';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface ComingSoonOverlayProps {
  children: ReactNode;
  className?: string;
  badgeClassName?: string;
  tooltipText: string;
}

export const ComingSoonOverlay = ({
  children,
  className,
  badgeClassName,
  tooltipText,
}: ComingSoonOverlayProps) => (
  <div
    data-coming-soon="true"
    data-coming-soon-overlay="true"
    aria-disabled="true"
    className={cn(
      'relative block w-full cursor-not-allowed',
      className,
    )}
  >
    <div className="pointer-events-none opacity-50">{children}</div>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-paper/40"
    >
      <ComingSoonBadge
        className={cn('px-2 py-1', badgeClassName)}
      />
    </div>
    <span className="sr-only">{tooltipText}</span>
  </div>
);
