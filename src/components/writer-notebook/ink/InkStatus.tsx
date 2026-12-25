import { useTranslation } from 'react-i18next';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { Icon } from '@/components/ui/icon';
import { Lock } from '@/components/libs/icons';
import { Button } from '@/components/ui/Button';
import { StatusGlyph } from '@/components/ui/StatusGlyph';
import type { SaveState } from '@/lib/writerNotebookIntegration/inkQueue';

export const InkStatus = ({ api, status }: { api: PaperController; status: SaveState }) => {
  const { t } = useTranslation('screens');
  const readOnly = api.getState().readOnly;
  return (
    <div role="status" className="flex shrink-0 items-center gap-2 font-sans text-xs tracking-normal text-ink-3">
      {status === 'saving' && t('ink.saving')}
      {status === 'saved' && !readOnly && <StatusGlyph kind="success" mono={false} className="paper-saved text-xs tracking-normal">{t('ink.saved')}</StatusGlyph>}
      {readOnly && <>
        <Icon icon={Lock} size="xs" />{t('ink.readOnly')}
        <Button size="sm" kind="ghost" className="ml-1" onClick={() => { api.setReadOnly(false); }}>{t('ink.edit')}</Button>
      </>}
    </div>
  );
};
