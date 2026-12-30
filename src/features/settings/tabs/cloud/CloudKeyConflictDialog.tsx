import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent } from '@dopamindlabs/writer-ui';
import { adoptAccountKey, eraseSyncedContent } from '@/core/cloud/cloudClient';
import { CloudKeyConflictUnlockStep } from './CloudKeyConflictUnlockStep';
import { CloudKeyConflictEraseStep } from './CloudKeyConflictEraseStep';
import { useKeyConflictResolution } from './useKeyConflictResolution';

export interface CloudKeyConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResolved: () => void;
  /** Injectable for tests/stories; default to the real actions. */
  onAdopt?: (passphrase: string) => Promise<void>;
  onErase?: () => Promise<void>;
}

/**
 * Resolves a key mismatch: the account already holds encrypted notes protected
 * by a passphrase created on another device. One prominent path — unlock with
 * that passphrase and adopt the account key — and a separate, destructive escape
 * hatch for when it is lost. One decision per step.
 */
export const CloudKeyConflictDialog = ({
  open,
  onOpenChange,
  onResolved,
  onAdopt = (passphrase) => adoptAccountKey(passphrase, passphrase),
  onErase = eraseSyncedContent,
}: CloudKeyConflictDialogProps) => {
  const { t } = useTranslation('common');
  const resolution = useKeyConflictResolution({
    onAdopt,
    onErase,
    onResolved,
    onClose: () => {
      onOpenChange(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t('close')}
        data-testid="cloud-conflict-dialog"
        className="max-w-md"
      >
        {resolution.step === 'unlock' ? (
          <CloudKeyConflictUnlockStep
            value={resolution.value}
            error={resolution.error}
            busy={resolution.busy}
            onValue={resolution.setValue}
            onSubmit={resolution.submitUnlock}
            onNoPassphrase={() => {
              resolution.showStep('erase');
            }}
          />
        ) : (
          <CloudKeyConflictEraseStep
            error={resolution.error}
            busy={resolution.busy}
            eraseWord={resolution.eraseWord}
            confirmValue={resolution.eraseConfirm}
            canErase={resolution.canErase}
            onConfirmValue={resolution.setEraseConfirm}
            onBack={() => {
              resolution.showStep('unlock');
            }}
            onErase={resolution.confirmErase}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
