import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { PairingAttempt, type PairingAttemptProps } from './PairingAttempt';

export interface PairDeviceDialogProps extends Omit<PairingAttemptProps, 'retry'> {
  onOpenChange: (open: boolean) => void;
}

/** Remount the whole exchange on retry so late callbacks cannot reach a new attempt. */
export const PairDeviceDialog = ({ onOpenChange, ...props }: PairDeviceDialogProps) => {
  const [attempt, setAttempt] = useState(0);
  return (
    <Dialog open={props.open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="pair-device-dialog"
        className="max-h-[calc(100dvh-2rem)] max-w-md grid-cols-1 overflow-y-auto overscroll-contain max-sm:gap-2 max-sm:px-4 max-sm:py-3"
      >
        <PairingAttempt key={attempt} {...props} retry={() => { setAttempt((n) => n + 1); }} />
      </DialogContent>
    </Dialog>
  );
};
