import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FormatBarButtonProps {
  label: string;
  /** Omit for a one-off action, which has no on or off state. */
  pressed?: boolean;
  onPress: () => void;
  children: ReactNode;
  className?: string;
  'data-testid': string;
}

export const FormatBarButton = ({
  label,
  pressed,
  onPress,
  children,
  className,
  'data-testid': testId,
}: FormatBarButtonProps) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={pressed}
    data-testid={testId}
    // Taking focus from the text would close the keyboard mid-sentence.
    onMouseDown={(e) => { e.preventDefault(); }}
    onClick={onPress}
    className={cn(
      'flex h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-ink-2 active:bg-paper-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink [&_svg]:h-5 [&_svg]:w-5',
      pressed && 'bg-ink text-paper active:bg-ink',
      className,
    )}
  >
    {children}
  </button>
);
