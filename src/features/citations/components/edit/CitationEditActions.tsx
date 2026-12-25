import { Button } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';

interface CitationEditActionsProps {
  busy: boolean;
  editTestId: string;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
}

export const CitationEditActions = ({
  busy,
  editTestId,
  onCancel,
  onDelete,
  onSave,
}: CitationEditActionsProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="mt-3 flex items-center justify-between text-[12px]">
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        className="text-ink-3 hover:text-ink disabled:opacity-50"
        data-testid={`${editTestId}-delete`}
      >
        {t('citations.edit.delete')}
      </button>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="text-ink-3 hover:text-ink disabled:opacity-50"
          data-testid={`${editTestId}-cancel`}
        >
          {t('citations.edit.cancel')}
        </button>
        <Button
          kind="ghost"
          size="sm"
          onClick={onSave}
          disabled={busy}
          data-testid={`${editTestId}-save`}
        >
          {busy ? t('citations.edit.saving') : t('citations.edit.save')}
        </Button>
      </div>
    </div>
  );
};
