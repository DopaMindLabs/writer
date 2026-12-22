import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from '@/components/libs/icons';
import { cn } from '@/lib/utils';
import {
  DialogPrimitiveClose,
  DialogPrimitiveContent,
  DialogPrimitiveOverlay,
  DialogPrimitivePortal,
  DialogPrimitiveRoot,
  DialogPrimitiveTitle,
} from './dialog.primitives';
import { IconButton } from './icon';

export interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs as the sheet leaves, in place of returning focus to what opened it. */
  onClosed?: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

/**
 * The phone's one overlay for menus and panels: a titled sheet that rises from
 * the bottom edge, scrolls inside itself and clears the keyboard and the home
 * indicator. Hidden from the `md` breakpoint up, where panels dock instead.
 */
export const BottomSheet = ({
  open,
  onOpenChange,
  onClosed,
  title,
  children,
  className,
  'data-testid': testId,
}: BottomSheetProps) => {
  const { t } = useTranslation('common');
  return (
    <DialogPrimitiveRoot open={open} onOpenChange={onOpenChange}>
      <DialogPrimitivePortal>
        <DialogPrimitiveOverlay className="fixed inset-0 z-50 bg-scrim data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 md:hidden" />
        <DialogPrimitiveContent
          aria-describedby={undefined}
          data-testid={testId}
          onCloseAutoFocus={
            onClosed &&
            ((e) => {
              e.preventDefault();
              onClosed();
            })
          }
          className={cn(
            'fixed inset-x-0 bottom-[var(--keyboard-inset)] z-50 flex max-h-[calc(85vh-var(--keyboard-inset))] flex-col rounded-t-2xl bg-paper pb-[env(safe-area-inset-bottom)] text-ink shadow-overlay-sheet outline-none md:hidden',
            'duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
            className,
          )}
        >
          <div className="flex min-h-[52px] shrink-0 items-center pl-5 pr-1 pt-1">
            <DialogPrimitiveTitle className="min-w-0 flex-1 truncate font-serif text-[17px] font-medium leading-tight">
              {title}
            </DialogPrimitiveTitle>
            <DialogPrimitiveClose asChild>
              <IconButton icon={X} label={t('close')} />
            </DialogPrimitiveClose>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </DialogPrimitiveContent>
      </DialogPrimitivePortal>
    </DialogPrimitiveRoot>
  );
};
