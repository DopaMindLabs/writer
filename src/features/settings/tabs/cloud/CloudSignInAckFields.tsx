import { useTranslation } from 'react-i18next';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Checkbox } from '@dopamindlabs/writer-ui/Checkbox';
import { InlineBanner } from '@dopamindlabs/writer-ui/InlineBanner';

export interface CloudSignInAckFieldsProps {
  acknowledged: boolean;
  onAcknowledged: (acknowledged: boolean) => void;
  backupConfirmed: boolean;
  onBackupConfirmed: (confirmed: boolean) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Body of the sign-in acknowledgement: the terms, the ticks, and the actions. */
export const CloudSignInAckFields = ({
  acknowledged,
  onAcknowledged,
  backupConfirmed,
  onBackupConfirmed,
  onCancel,
  onConfirm,
}: CloudSignInAckFieldsProps) => {
  const { t } = useTranslation('screens');
  const k = (name: string) => t(`settings.cloud.ack.${name}`);
  return (
    <>
      <InlineBanner kind="error" data-testid="cloud-signin-ack-warning">
        <p className="text-danger">{k('noServer')}</p>
        <p className="mt-2 text-danger">{k('evaluation')}</p>
      </InlineBanner>
      <Checkbox
        data-testid="cloud-signin-ack-checkbox"
        label={k('confirmLabel')}
        checked={acknowledged}
        onChange={(e) => {
          onAcknowledged(e.target.checked);
        }}
      />
      <Checkbox
        data-testid="cloud-signin-ack-backup"
        label={k('backupLabel')}
        checked={backupConfirmed}
        onChange={(e) => {
          onBackupConfirmed(e.target.checked);
        }}
      />
      <div className="flex justify-end gap-2">
        <Button
          kind="secondary"
          size="sm"
          onClick={onCancel}
          data-testid="cloud-signin-ack-cancel"
        >
          {k('cancel')}
        </Button>
        <Button
          kind="primary"
          size="sm"
          disabled={!acknowledged}
          onClick={onConfirm}
          data-testid="cloud-signin-ack-continue"
        >
          {k('continue')}
        </Button>
      </div>
    </>
  );
};
