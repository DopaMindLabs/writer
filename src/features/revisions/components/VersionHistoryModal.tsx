import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@dopamindlabs/writer-ui';
import { useUI } from '@/core/state/ui';
import { useRevisions } from '@/features/revisions/hooks/useRevisions';
import type { Doc } from '@/core/database/schema';
import { RevisionList } from './VersionHistoryModal/RevisionList';
import { DiffPanel } from './VersionHistoryModal/DiffPanel';

interface VersionHistoryModalProps {
  doc: Doc;
}

export const VersionHistoryModal = ({ doc }: VersionHistoryModalProps) => {
  const { t } = useTranslation('chrome');
  const open = useUI((s) => s.versionModalOpen);
  const setOpen = useUI((s) => s.setVersionModalOpen);
  const revisions = useRevisions(doc.id);
  const compare = useUI((s) => s.compareRevisionIds);
  const setCompare = useUI((s) => s.setCompareRevisionIds);

  useEffect(() => {
    if (!open) return;
    const stillValid = revisions.some((r) => r.id === compare.base);
    if (!stillValid) {
      setCompare({ base: revisions[0]?.id ?? null, compare: null });
    }
  }, [open, revisions, compare.base, setCompare]);

  const selected = revisions.find((r) => r.id === compare.base) ?? null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        closeLabel={t('common:close')}
        data-testid="version-history-modal"
        className="flex h-[70vh] max-w-3xl flex-col gap-0 p-0"
      >
        <DialogHeader className="border-b border-rule px-5 py-4 text-left">
          <DialogTitle>{t('versionModal.title')}</DialogTitle>
          <DialogDescription>
            {t('versionModal.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1">
          <RevisionList
            revisions={revisions}
            selectedId={compare.base}
            onSelect={(id) => { setCompare({ base: id, compare: null }); }}
          />
          <DiffPanel doc={doc} selected={selected} />
        </div>
      </DialogContent>
    </Dialog>
  );
};
