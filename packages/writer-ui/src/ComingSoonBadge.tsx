import { cn } from './cn.js';

export interface ComingSoonBadgeProps {
  readonly label: string;
  readonly className?: string;
}

export const ComingSoonBadge = ({ label, className }: ComingSoonBadgeProps) => {
  return (
    <span
      data-testid="coming-soon-badge"
      className={cn(
        'inline-block bg-paper-2 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-ink-3',
        className,
      )}
    >
      {label}
    </span>
  );
};
