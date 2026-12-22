import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PillToggle } from '@/components/ui/PillToggle';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { useIsPhone } from '@/hooks/useIsPhone';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { ArrowLeft, Pin, RotateCcw } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { useUI, type DiffMode } from '@/store/ui';
import { useRevisions } from '@/hooks/useRevisions';
import { db } from '@/db/db';
import { updateReplicatedRow } from '@/lib/writerSyncIntegration/replicatedRowUpdate';
import type { Doc, Revision } from '@/db/schema';
import {
  computeInlineDiff,
  computeSideBySideDiff,
  lexicalJsonToPlainText,
  restoreRevision,
} from '@/lib/revisions';
import { cn } from '@/lib/utils';
import { appLogger } from '@/lib/appLogger';
import {
  formatRevisionAge,
  formatRevisionSubtitle,
} from './revisionDisplay';

interface VersionHistoryModalProps {
  doc: Doc;
}

export const VersionHistoryModal = ({ doc }: VersionHistoryModalProps) => {
  const { t } = useTranslation('chrome');
  const open = useUI((s) => s.versionModalOpen);
  const setOpen = useUI((s) => s.setVersionModalOpen);
  // Leaving the document closes it, so a phone's back gesture never strands it open.
  useEffect(() => () => { setOpen(false); }, [setOpen]);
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
  // A phone has room for the list or one version, never both.
  const [viewing, setViewing] = useState(false);
  useEffect(() => { if (open) setViewing(false); }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        data-testid="version-history-modal"
        className="flex h-[70vh] max-w-3xl flex-col gap-0 p-0 max-md:left-0 max-md:top-0 max-md:h-full max-md:max-h-none max-md:w-full max-md:translate-x-0 max-md:translate-y-0 max-md:overflow-hidden max-md:border-0 max-md:pb-[env(safe-area-inset-bottom)] max-md:pt-[env(safe-area-inset-top)]"
      >
        <DialogHeader className="border-b border-rule px-5 py-4 text-left max-md:py-3">
          <DialogTitle>{t('versionModal.title')}</DialogTitle>
          <DialogDescription>
            {t('versionModal.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1">
          <RevisionList
            revisions={revisions}
            selectedId={compare.base}
            onSelect={(id) => {
              setCompare({ base: id, compare: null });
              setViewing(true);
            }}
            className={cn(viewing && 'max-md:hidden')}
          />
          <DiffPanel
            doc={doc}
            selected={selected}
            onBack={() => { setViewing(false); }}
            className={cn(!viewing && 'max-md:hidden')}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

const REVISION_FILTERS: { labelKey: string; matches: (rev: Revision) => boolean }[] = [
  { labelKey: 'versionModal.filterAll', matches: () => true },
  { labelKey: 'versionModal.filterPinned', matches: (rev) => Boolean(rev.pinned) },
  { labelKey: 'versionModal.filterNamed', matches: (rev) => Boolean(rev.label) },
];

interface RevisionListProps {
  revisions: Revision[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
}

const RevisionList = ({ revisions, selectedId, onSelect, className }: RevisionListProps) => {
  const { t } = useTranslation('chrome');
  const isPhone = useIsPhone();
  const [filter, setFilter] = useState(0);
  const shown = isPhone ? revisions.filter(REVISION_FILTERS[filter].matches) : revisions;
  return (
    <div
      data-testid="version-modal-list"
      className={cn('w-56 shrink-0 overflow-auto border-r border-rule max-md:w-full max-md:border-r-0', className)}
      aria-label={t('versionModal.listLabel')}
    >
      {isPhone && revisions.length > 0 && (
        <ChipGroup
          label={t('versionModal.filterLabel')}
          options={REVISION_FILTERS.map(({ labelKey }) => t(labelKey))}
          active={filter}
          onChange={setFilter}
          className="px-5 py-3"
        />
      )}
      {shown.length === 0 ? (
        <p className="px-4 py-3 font-serif text-[12px] italic text-ink-3 max-md:px-5 max-md:text-[16px]">
          {t(revisions.length === 0 ? 'versionModal.empty' : 'versionModal.noMatches')}
        </p>
      ) : (
        shown.map((rev) => (
          <RevisionListItem
            key={rev.id}
            revision={rev}
            isNewest={rev.id === revisions[0].id}
            selected={rev.id === selectedId}
            onSelect={() => { onSelect(rev.id); }}
          />
        ))
      )}
    </div>
  );
};

interface RevisionListItemProps {
  revision: Revision;
  isNewest: boolean;
  selected: boolean;
  onSelect: () => void;
}

const RevisionListItem = ({
  revision,
  isNewest,
  selected,
  onSelect,
}: RevisionListItemProps) => {
  const { t } = useTranslation('chrome');
  const togglePin = (): void => {
    void updateReplicatedRow(db.revisions, revision.id, { pinned: !revision.pinned });
  };
  return (
    <div
      className={cn(
        'flex items-center gap-2 border-b border-rule/60 px-3 py-2 max-md:min-h-14 max-md:pl-5 max-md:pr-1',
        selected && 'bg-paper-2',
      )}
    >
      <button
        type="button"
        data-testid={`version-modal-item-${revision.id}`}
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex items-center gap-1.5 font-serif text-[12px] text-ink max-md:text-[16px]">
          <span className={cn(isNewest && 'font-medium')}>
            {formatRevisionAge(revision.createdAt, t)}
          </span>
          {isNewest && (
            <Eyebrow asChild size={9} tone="paper">
              <span className="bg-ink px-1">{t('inspector.history.now')}</span>
            </Eyebrow>
          )}
        </div>
        <div className="truncate font-serif text-[11px] italic text-ink-3 max-md:text-[14px]">
          {formatRevisionSubtitle(revision, t)}
        </div>
      </button>
      <IconButton
        icon={Pin}
        label={t(revision.pinned ? 'versionModal.unpin' : 'versionModal.pin')}
        onClick={togglePin}
        className={cn('h-5 w-5', revision.pinned ? 'text-ink' : 'text-ink-4')}
      />
    </div>
  );
};

interface DiffPanelProps {
  doc: Doc;
  selected: Revision | null;
  onBack: () => void;
  className?: string;
}

const DiffPanel = ({ doc, selected, onBack, className }: DiffPanelProps) => {
  const { t } = useTranslation('chrome');
  const isPhone = useIsPhone();
  const storedMode = useUI((s) => s.diffMode);
  const diffMode = isPhone ? 'inline' : storedMode;
  const setDiffMode = useUI((s) => s.setDiffMode);
  const setOpen = useUI((s) => s.setVersionModalOpen);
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
      <div className={cn('flex flex-1 items-center justify-center p-6', className)}>
        <p className="font-serif text-[13px] italic text-ink-3">
          {t('versionModal.selectBase')}
        </p>
      </div>
    );
  }

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col', className)}>
      {isPhone ? (
        <VersionBackRow revision={selected} onBack={onBack} />
      ) : (
        <DiffToolbar diffMode={diffMode} setDiffMode={setDiffMode} />
      )}
      <div className="min-h-0 flex-1 overflow-auto p-4" data-testid="diff-view">
        {diffMode === 'inline' ? (
          <DiffInline oldText={selected.text} newText={currentText} />
        ) : (
          <DiffSideBySide oldText={selected.text} newText={currentText} />
        )}
      </div>
      <RestoreFooter onRestore={restore} />
    </div>
  );
};

const RestoreFooter = ({ onRestore }: { onRestore: () => void }) => {
  const { t } = useTranslation('chrome');
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <>
        <div className="flex justify-end border-t border-rule px-4 py-3 max-md:px-5 [&>button]:max-md:w-full">
          <Button
            kind="secondary"
            size="sm"
            data-testid="modal-restore"
            onClick={() => { setConfirmOpen(true); }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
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
          onConfirm={onRestore}
        />
    </>
  );
};

const VersionBackRow = ({ revision, onBack }: { revision: Revision; onBack: () => void }) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="flex h-[52px] shrink-0 items-center gap-1 border-b border-rule px-1">
      <IconButton icon={ArrowLeft} label={t('versionModal.back')} onClick={onBack} data-testid="version-back" />
      <span className="truncate font-serif text-[16px]">{formatRevisionAge(revision.createdAt, t)}</span>
    </div>
  );
};

interface DiffToolbarProps {
  diffMode: DiffMode;
  setDiffMode: (mode: DiffMode) => void;
}

const DiffToolbar = ({ diffMode, setDiffMode }: DiffToolbarProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
      <Eyebrow size={9} tone="ink3">
        {t('versionModal.compareWith')}
      </Eyebrow>
      <div className="flex items-center gap-2">
        <Eyebrow size={9} tone="ink4">
          {t('versionModal.inline')}
        </Eyebrow>
        <PillToggle
          on={diffMode === 'side-by-side'}
          onToggle={() => {
            setDiffMode(diffMode === 'side-by-side' ? 'inline' : 'side-by-side');
          }}
          label={t('versionModal.diffModeLabel')}
          data-testid="diff-mode-toggle"
        />
        <Eyebrow size={9} tone="ink4">
          {t('versionModal.sideBySide')}
        </Eyebrow>
      </div>
    </div>
  );
};

interface DiffTextProps {
  oldText: string;
  newText: string;
}

const DiffInline = ({ oldText, newText }: DiffTextProps) => {
  const { t } = useTranslation('chrome');
  const segments = computeInlineDiff(oldText, newText);
  const changed = segments.some((s) => s.op !== 'equal');
  if (!changed) {
    return (
      <p className="font-serif text-[13px] italic text-ink-3">
        {t('versionModal.identical')}
      </p>
    );
  }
  return (
    <p className="whitespace-pre-wrap font-serif text-[13px] leading-relaxed max-md:text-[17px] text-ink">
      {segments.map((seg, i) => (
        <span
          key={i}
          className={cn(
            seg.op === 'added' && 'bg-success-bg text-success',
            seg.op === 'removed' && 'bg-danger-bg text-danger line-through',
          )}
        >
          {seg.value}
        </span>
      ))}
    </p>
  );
};

const DiffSideBySide = ({ oldText, newText }: DiffTextProps) => {
  const { t } = useTranslation('chrome');
  const rows = computeSideBySideDiff(oldText, newText);
  const changed = rows.some((r) => r.kind !== 'equal');
  if (!changed) {
    return (
      <p className="font-serif text-[13px] italic text-ink-3">
        {t('versionModal.identical')}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-px bg-rule font-serif text-[12px] leading-relaxed">
      {rows.map((row, i) => (
        <DiffRow key={i} row={row} />
      ))}
    </div>
  );
};

const DiffRow = ({
  row,
}: {
  row: { kind: string; left: string; right: string };
}) => (
  <>
    <div
      data-testid={`diff-before-${row.kind}`}
      className={cn(
        'min-h-[1.5em] whitespace-pre-wrap bg-paper px-2 py-0.5 text-ink',
        (row.kind === 'removed' || row.kind === 'changed') &&
          'bg-danger-bg text-danger',
      )}
    >
      {row.left}
    </div>
    <div
      data-testid={`diff-after-${row.kind}`}
      className={cn(
        'min-h-[1.5em] whitespace-pre-wrap bg-paper px-2 py-0.5 text-ink',
        (row.kind === 'added' || row.kind === 'changed') &&
          'bg-success-bg text-success',
      )}
    >
      {row.right}
    </div>
  </>
);
