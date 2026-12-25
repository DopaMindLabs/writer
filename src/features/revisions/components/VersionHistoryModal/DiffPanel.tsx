import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@dopamindlabs/writer-ui/ConfirmDialog';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { useUI } from '@/core/state/ui';
import type { Doc, Revision } from '@/core/database/schema';
import { lexicalJsonToPlainText, restoreRevision } from '@/features/revisions/services';
import { appLogger } from '@/core/logging/appLogger';
import { DiffToolbar } from './DiffToolbar';
import { DiffInline } from './DiffInline';
import { DiffSideBySide } from './DiffSideBySide';

interface DiffPanelProps {
  doc: Doc;
  selected: Revision | null;
}

export const DiffPanel = ({ doc, selected }: DiffPanelProps) => {
  const { t } = useTranslation('chrome');
  const diffMode = useUI((s) => s.diffMode);
  const setDiffMode = useUI((s) => s.setDiffMode);
  const setOpen = useUI((s) => s.setVersionModalOpen);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const currentText = lexicalJsonToPlainText(doc.body);

  const restore = (): void => {
    if (!selected) return;
    void restoreRevision(doc.id, selected.id)
      .then(() => { setOpen(false); })
      .catch((err: unknown) => {
        appLogger.error('Failed to restore revision', err);
      });
  };

  if (!selected) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="font-serif text-[13px] italic text-ink-3">
          {t('versionModal.selectBase')}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <DiffToolbar diffMode={diffMode} setDiffMode={setDiffMode} />
      <div className="min-h-0 flex-1 overflow-auto p-4" data-testid="diff-view">
        {diffMode === 'inline' ? (
          <DiffInline oldText={selected.text} newText={currentText} />
        ) : (
          <DiffSideBySide oldText={selected.text} newText={currentText} />
        )}
      </div>
      <div className="flex justify-end border-t border-rule px-4 py-3">
        <Button
          kind="secondary"
          size="sm"
          data-testid="modal-restore"
          onClick={() => { setConfirmOpen(true); }}
        >
          <Icon icon="restore" />
          {t('versionModal.restore')}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('versionModal.restoreTitle')}
        description={t('versionModal.restoreConfirm')}
        confirmLabel={t('versionModal.restore')}
        cancelLabel={t('versionModal.cancel')}
        confirmKind="dangerous"
        onConfirm={restore}
      />
    </div>
  );
};
