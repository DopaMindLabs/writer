import {
  Button,
  DeleteConfirmField,
  DeleteIcon,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Icon,
} from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { useDeleteSpace } from '@/features/spaces';
import type { Space } from '@/core/database/schema';

interface DeleteSpaceDialogProps {
  space: Space;
  open: boolean;
  onOpenChange: (next: boolean) => void;
}

export const DeleteSpaceDialog = ({
  space,
  open,
  onOpenChange,
}: DeleteSpaceDialogProps) => {
  const { t } = useTranslation('screens');
  const { typed, setTyped, canDelete, handleOpenChange, handleConfirm } =
    useDeleteSpace(space, onOpenChange);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent closeLabel={t('common:close')}>
        <DialogHeader>
          <DialogTitle className="font-serif">
            {t('settings.space.danger.dialogTitle', { name: space.name })}
          </DialogTitle>
          <DialogDescription>
            {t('settings.space.danger.dialogBody')}
          </DialogDescription>
        </DialogHeader>

        <DeleteConfirmField
          label={t('settings.space.danger.typeToConfirm', { name: space.name })}
          value={typed}
          onChange={setTyped}
          testId="space-settings-delete-dialog-input"
        />

        <div className="flex items-center justify-end gap-2">
          <Button
            data-testid="space-settings-delete-dialog-cancel"
            kind="secondary"
            onClick={() => {
              handleOpenChange(false);
            }}
          >
            {t('settings.space.danger.cancel')}
          </Button>
          <Button
            data-testid="space-settings-delete-dialog-confirm"
            kind="dangerous"
            onClick={() => void handleConfirm()}
            disabled={!canDelete}
          >
            <Icon icon={DeleteIcon} />
            {t('settings.space.danger.confirm')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
