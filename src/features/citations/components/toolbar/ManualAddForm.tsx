import { Button } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { TextArea } from '@dopamindlabs/writer-ui/TextArea';
import { useTranslation } from 'react-i18next';
import { useManualAdd, type ManualAddOptions } from '@/features/citations/hooks/useManualAdd';

interface ManualAddFormProps extends ManualAddOptions {
  xPad: string;
}

export const ManualAddForm = ({ spaceId, xPad, onClose, onStatus }: ManualAddFormProps) => {
  const { t } = useTranslation('screens');
  const { raw, setRaw, submitting, onSubmit } = useManualAdd({
    spaceId,
    onClose,
    onStatus,
  });

  return (
    <div
      className={cn('border-b border-rule bg-paper-2 py-4', xPad)}
      data-testid="citations-manual-add"
    >
      <Eyebrow className="mb-2">{t('citations.pasteHeader')}</Eyebrow>
      <TextArea
        value={raw}
        onChange={(e) => { setRaw(e.target.value); }}
        rows={4}
        placeholder={t('citations.manualAdd.bibtexPlaceholder')}
        className="rounded-sm font-mono text-[12px] placeholder:not-italic placeholder:font-mono"
        data-testid="citations-manual-add-input"
      />
      <div className="mt-2 flex items-center justify-end gap-3 text-[11px]">
        <button
          type="button"
          onClick={onClose}
          className="text-ink-3 hover:text-ink"
          data-testid="citations-manual-add-cancel"
        >
          {t('citations.manualCancel')}
        </button>
        <Button
          kind="ghost"
          size="sm"
          onClick={() => { void onSubmit(); }}
          disabled={submitting || !raw.trim()}
          data-testid="citations-manual-add-submit"
        >
          {submitting ? t('citations.adding') : t('citations.addCitation')}
        </Button>
      </div>
    </div>
  );
};
