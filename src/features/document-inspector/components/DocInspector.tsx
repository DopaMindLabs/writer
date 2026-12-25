import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Pin, RotateCcw } from '@dopamindlabs/writer-ui/icons';
import { useUI, type InspectorSection } from '@/core/state/ui';
import { useRevisions } from '@/features/revisions/hooks/useRevisions';
import { useDocument, useSections } from '@/features/documents/hooks/useDocuments';
import {
  useEffectiveInspectorConfig,
  useGlobalInspectorConfig,
} from '@/features/document-inspector/hooks/useDocInspectorConfig';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/lib/writerSyncIntegration/replicatedRowUpdate';
import type { Doc, Revision } from '@/core/database/schema';
import { updateDocMeta } from '@/features/documents/services';
import {
  countCharacters,
  countWords,
  lexicalJsonToPlainText,
  restoreRevision,
} from '@/features/revisions/services';
import { enabledStages } from '@/features/document-inspector/utils/config';
import { lexicalJsonToOutline, type OutlineEntry } from '@/features/document-inspector/utils/outline';
import { resolveStatus } from '@/features/document-inspector/utils/status';
import type { InspectorToggleKey } from '@/features/document-inspector/utils/features';
import { appLogger } from '@/core/logging/appLogger';
import { ComingSoon } from '@/features/settings';
import { EditorTypographyControl } from './EditorTypographyControl';
import { ConfirmDialog } from '@dopamindlabs/writer-ui/ConfirmDialog';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Kbd } from '@dopamindlabs/writer-ui/Kbd';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { Select } from '@dopamindlabs/writer-ui/Select';
import { TextField } from '@dopamindlabs/writer-ui/TextField';
import { DateField } from '@dopamindlabs/writer-ui/DateField';
import { cn } from '@dopamindlabs/writer-ui/cn';
import {
  formatRevisionAge,
  formatRevisionSubtitle,
} from '@/features/revisions/utils/revisionDisplay';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

const TABS: InspectorSection[] = ['outline', 'info', 'history', 'actions'];

interface DocInspectorProps {
  docName: string;
  docId: string;
  hideHistory?: boolean;
  readOnly?: boolean;
  className?: string;
}

interface DocInspectorTabsProps {
  tabs: InspectorSection[];
  section: InspectorSection;
  setSection: (id: InspectorSection) => void;
}

const DocInspectorTabs = ({
  tabs,
  section,
  setSection,
}: DocInspectorTabsProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="flex border-b border-rule">
      {tabs.map((id) => {
        const on = section === id;
        return (
          <button
            key={id}
            data-testid={`doc-inspector-tab-${id}`}
            type="button"
            onClick={() => { setSection(id); }}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex-1 border-b-2 px-1.5 py-2 text-center font-mono text-[9px] tracking-wider transition-colors',
              on
                ? 'border-ink text-ink'
                : 'border-transparent text-ink-3 hover:text-ink-2',
            )}
          >
            {t(`inspector.tabs.${id}`)}
          </button>
        );
      })}
    </div>
  );
};

export const DocInspector = ({
  docName,
  docId,
  hideHistory = false,
  readOnly = false,
  className,
}: DocInspectorProps) => {
  const { t } = useTranslation('chrome');
  const setInspectorMode = useUI((s) => s.setInspectorMode);
  const section = useUI((s) => s.inspectorSection);
  const setSection = useUI((s) => s.setInspectorSection);

  const tabs = hideHistory ? TABS.filter((id) => id !== 'history') : TABS;
  const activeSection =
    hideHistory && section === 'history' ? 'outline' : section;

  return (
    <aside
      data-testid="doc-inspector"
      className={cn(
        'relative hidden w-72 shrink-0 flex-col border-l border-rule bg-paper-2 md:flex',
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-rule px-4 py-3">
        <span
          data-testid="doc-inspector-name"
          className={cn(eyebrowRecipe({ size: 9 }), 'flex-1 truncate')}
        >
          {docName || '—'}
        </span>
        <IconButton
          data-testid="doc-inspector-collapse"
          icon={ChevronRight}
          label={t('inspector.collapse')}
          onClick={() => { setInspectorMode('icons'); }}
          className="hidden h-5 w-5 md:inline-flex"
        />
      </div>

      <DocInspectorTabs
        tabs={tabs}
        section={activeSection}
        setSection={setSection}
      />

      <div
        data-testid={`doc-inspector-pane-${activeSection}`}
        className="flex-1 overflow-auto"
      >
        {activeSection === 'outline' && <OutlinePane docId={docId} />}
        {activeSection === 'info' && (
          <InfoPane docId={docId} readOnly={readOnly} />
        )}
        {activeSection === 'history' && <HistoryPane docId={docId} />}
        {activeSection === 'actions' && <ActionsPane />}
      </div>
    </aside>
  );
};

const outlineIndent = (level: number): string => {
  if (level <= 1) return 'pl-0';
  if (level === 2) return 'pl-3.5';
  if (level === 3) return 'pl-7';
  return 'pl-[42px]';
};

const OutlineRow = ({ entry }: { entry: OutlineEntry }) => (
  <li
    data-testid="outline-row"
    data-level={entry.level}
    className={cn('flex items-baseline gap-2 py-1.5', outlineIndent(entry.level))}
  >
    <span className="w-5 shrink-0 font-mono text-[8px] tracking-wider text-ink-4">
      {`H${String(entry.level)}`}
    </span>
    <span className="flex-1 font-serif text-[13px] text-ink-2">{entry.text}</span>
  </li>
);

const OutlinePane = ({ docId }: { docId: string }) => {
  const { t } = useTranslation('chrome');
  const doc = useDocument(docId);
  const body = doc?.body;
  const entries = useMemo(
    () => (body ? lexicalJsonToOutline(body) : []),
    [body],
  );
  return (
    <div className="px-4 py-3.5">
      <Eyebrow size={9} tone="ink4" className="mb-2">
        {t('inspector.outline.title')} ·{' '}
        {t('inspector.outline.sectionSummary', { count: entries.length })}
      </Eyebrow>
      {entries.length === 0 ? (
        <p
          data-testid="outline-empty"
          className="font-serif text-[12px] italic text-ink-3"
        >
          {t('inspector.outline.empty')}
        </p>
      ) : (
        <ul aria-label={t('inspector.outline.title')}>
          {entries.map((entry, i) => (
            <OutlineRow key={i} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
};

const writeMeta = (doc: Doc, patch: Partial<Doc['meta']>): void => {
  void updateDocMeta(doc.id, patch);
};

const parseLimit = (raw: string): number | undefined => {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : undefined;
};

const isOver = (count: number, limit: number | undefined): boolean =>
  limit !== undefined && limit > 0 && count > limit;

const formatCount = (count: number, limit: number | undefined): string =>
  limit !== undefined && limit > 0
    ? `${count.toLocaleString()} / ${limit.toLocaleString()}`
    : count.toLocaleString();

const InfoLabel = ({ children }: { children: ReactNode }) => (
  <Eyebrow asChild>
    <span>{children}</span>
  </Eyebrow>
);

const MetaRow = ({
  label,
  value,
  warning = false,
  testId,
}: {
  label: string;
  value: ReactNode;
  warning?: boolean;
  testId?: string;
}) => (
  <div
    data-testid={testId}
    className="grid grid-cols-[88px_1fr] items-center gap-2.5 border-b border-rule/60 py-1.5"
  >
    <InfoLabel>{label}</InfoLabel>
    <span
      className={cn('font-serif text-[13px]', warning ? 'text-warning' : 'text-ink')}
    >
      {value}
    </span>
  </div>
);

const ControlRow = ({
  label,
  testId,
  children,
}: {
  label: string;
  testId?: string;
  children: ReactNode;
}) => (
  <div
    data-testid={testId}
    className="grid grid-cols-[88px_1fr] items-center gap-2.5 border-b border-rule/60 py-1.5"
  >
    <InfoLabel>{label}</InfoLabel>
    <div>{children}</div>
  </div>
);

const StatusControl = ({ doc, readOnly }: { doc: Doc; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const global = useGlobalInspectorConfig();
  const status = resolveStatus(doc.meta.status);
  const label = t('inspector.info.status');
  const stages = useMemo(() => enabledStages(global), [global]);
  if (readOnly) {
    return (
      <MetaRow
        testId="inspector-row-status"
        label={label}
        value={t(`inspector.status.${status}`)}
      />
    );
  }
  const ids = stages.includes(status) ? stages : [status, ...stages];
  return (
    <ControlRow testId="inspector-row-status" label={label}>
      <Select
        data-testid="inspector-status"
        aria-label={label}
        value={status}
        onChange={(e) => {
          writeMeta(doc, { status: e.target.value });
        }}
        options={ids.map((id) => ({
          value: id,
          label: t(`inspector.status.${id}`),
        }))}
      />
    </ControlRow>
  );
};

const LimitControl = ({
  doc,
  field,
  label,
  readOnly,
}: {
  doc: Doc;
  field: 'wordLimit' | 'charLimit';
  label: string;
  readOnly: boolean;
}) => {
  const { t } = useTranslation('chrome');
  const value = doc.meta[field];
  if (readOnly) {
    return (
      <MetaRow
        testId={`inspector-row-${field}`}
        label={label}
        value={value ? value.toLocaleString() : t('inspector.info.noLimit')}
      />
    );
  }
  return (
    <ControlRow testId={`inspector-row-${field}`} label={label}>
      <TextField
        data-testid={`inspector-${field}`}
        aria-label={label}
        type="number"
        min={0}
        value={value ?? ''}
        onChange={(e) => {
          const parsed = parseLimit(e.target.value);
          writeMeta(
            doc,
            field === 'wordLimit' ? { wordLimit: parsed } : { charLimit: parsed },
          );
        }}
        className="w-24"
      />
    </ControlRow>
  );
};

const DueDateControl = ({ doc, readOnly }: { doc: Doc; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const due = doc.meta.dueDate;
  const overdue = due !== undefined && due < Date.now();
  const label = t('inspector.info.dueDate');
  if (readOnly) {
    return (
      <MetaRow
        testId="inspector-row-dueDate"
        label={label}
        warning={overdue}
        value={
          due !== undefined
            ? new Date(due).toLocaleDateString()
            : t('inspector.info.noDueDate')
        }
      />
    );
  }
  return (
    <ControlRow testId="inspector-row-dueDate" label={label}>
      <DateField
        data-testid="inspector-due-date"
        aria-label={label}
        value={due}
        error={overdue}
        onChange={(v) => {
          writeMeta(doc, { dueDate: v });
        }}
      />
    </ControlRow>
  );
};

const InfoFields = ({
  doc,
  eff,
  readOnly,
}: {
  doc: Doc;
  eff: Record<InspectorToggleKey, boolean>;
  readOnly: boolean;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <>
      {eff.status && <StatusControl doc={doc} readOnly={readOnly} />}
      {eff.wordLimit && (
        <LimitControl
          doc={doc}
          field="wordLimit"
          label={t('inspector.info.wordLimit')}
          readOnly={readOnly}
        />
      )}
      {eff.charLimit && (
        <LimitControl
          doc={doc}
          field="charLimit"
          label={t('inspector.info.charLimit')}
          readOnly={readOnly}
        />
      )}
      {eff.dueDate && <DueDateControl doc={doc} readOnly={readOnly} />}
    </>
  );
};

const InfoPane = ({ docId, readOnly }: { docId: string; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const doc = useDocument(docId);
  const sections = useSections(doc?.spaceId);
  const inspector = useEffectiveInspectorConfig(doc?.spaceId);
  const body = doc?.body;
  const text = useMemo(
    () => (body ? lexicalJsonToPlainText(body) : ''),
    [body],
  );

  const words = useMemo(() => countWords(text), [text]);
  const chars = useMemo(() => countCharacters(text), [text]);

  if (!doc) {
    return <div data-testid="doc-inspector-info" className="px-4 py-3.5" />;
  }

  const { wordLimit, charLimit } = doc.meta;
  const sectionName =
    sections?.find((s) => s.id === doc.sectionId)?.label ?? '—';
  const eff = inspector.effective;

  const displayWordLimit = eff.wordLimit ? wordLimit : undefined;
  const displayCharLimit = eff.charLimit ? charLimit : undefined;

  return (
    <div data-testid="doc-inspector-info" className="px-4 py-3.5">
      <Eyebrow size={9} tone="ink4" className="mb-2.5">
        {t('inspector.info.title')}
      </Eyebrow>
      <MetaRow
        testId="inspector-row-words"
        label={t('inspector.info.words')}
        value={formatCount(words, displayWordLimit)}
        warning={isOver(words, displayWordLimit)}
      />
      <MetaRow
        testId="inspector-row-characters"
        label={t('inspector.info.characters')}
        value={formatCount(chars, displayCharLimit)}
        warning={isOver(chars, displayCharLimit)}
      />
      <MetaRow
        testId="inspector-row-updated"
        label={t('inspector.info.updated')}
        value={formatRevisionAge(doc.updatedAt, t)}
      />
      <MetaRow
        testId="inspector-row-section"
        label={t('inspector.info.section')}
        value={sectionName}
      />
      <InfoFields doc={doc} eff={eff} readOnly={readOnly} />
      <EditorTypographyControl doc={doc} readOnly={readOnly} />
    </div>
  );
};

const HistoryPane = ({ docId }: { docId: string }) => {
  const { t } = useTranslation('chrome');
  const revisions = useRevisions(docId);
  const setVersionModalOpen = useUI((s) => s.setVersionModalOpen);
  const setSaveVersionOpen = useUI((s) => s.setSaveVersionOpen);

  return (
    <div className="px-4 py-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Eyebrow size={9} tone="ink4">
          {t('inspector.history.title')} · {revisions.length}
        </Eyebrow>
        <Button
          kind="ghost"
          size="sm"
          data-testid="history-save-version"
          onClick={() => { setSaveVersionOpen(true); }}
        >
          {t('inspector.history.saveVersion')}
        </Button>
      </div>
      {revisions.length === 0 ? (
        <p className="font-serif text-[12px] italic text-ink-3">
          {t('inspector.history.empty')}
        </p>
      ) : (
        revisions.map((rev, i) => (
          <RevisionRow key={rev.id} revision={rev} isNewest={i === 0} />
        ))
      )}
      <Button
        kind="ghost"
        size="sm"
        data-testid="open-version-modal"
        onClick={() => { setVersionModalOpen(true); }}
        className="mt-3"
      >
        {t('inspector.history.full')}
      </Button>
    </div>
  );
};

const ActionsPane = () => {
  const { t } = useTranslation('chrome');

  return (
    <div className="py-2">
      <Eyebrow size={9} tone="ink4" className="px-4 pb-1 pt-2">
        {t('inspector.actions.label')}
      </Eyebrow>
      <ComingSoon overlay hint={t('inspector.expand')}>
        <ActionItem text={t('inspector.actions.rename')} />
        <ActionItem text={t('inspector.actions.move')} />
        <div className="my-1.5 h-px bg-rule" />
        <ActionItem text={t('inspector.actions.export')} keys="mod+e" />
        <ActionItem text={t('inspector.actions.print')} />
        <ActionItem text={t('inspector.actions.wordCount')} />
        <div className="my-1.5 h-px bg-rule" />
        <ActionItem text={t('inspector.actions.trash')} />
      </ComingSoon>
    </div>
  );
};

interface ActionItemProps {
  text: string;
  /** A platform-neutral chord for {@link Kbd}, e.g. `mod+e`. */
  keys?: string;
  badge?: string;
}

const ActionItem = ({ text, keys, badge }: ActionItemProps) => (
  <div className="flex items-center gap-2 px-4 py-1.5 text-[13px] text-ink-2 hover:bg-paper hover:text-ink">
    <span className="flex-1">{text}</span>
    {badge && (
      <Eyebrow asChild size={9} tone="ink3">
        <span>{badge}</span>
      </Eyebrow>
    )}
    {keys && <Kbd keys={keys} />}
  </div>
);

const RevisionRowActions = ({ revision }: { revision: Revision }) => {
  const { t } = useTranslation('chrome');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const togglePin = (): void => {
    void updateReplicatedRow(db.revisions, revision.id, { pinned: !revision.pinned });
  };
  const restore = (): void => {
    void restoreRevision(revision.docId, revision.id).catch((err: unknown) => {
      appLogger.error('Failed to restore revision', err);
    });
  };
  return (
    <>
      <IconButton
        icon={Pin}
        label={t(revision.pinned ? 'inspector.history.unpin' : 'inspector.history.pin')}
        onClick={togglePin}
        className={cn('h-5 w-5', revision.pinned ? 'text-ink' : 'text-ink-4')}
      />
      <IconButton
        icon={RotateCcw}
        label={t('inspector.history.restore')}
        onClick={() => { setConfirmOpen(true); }}
        className="h-5 w-5 text-ink-4"
      />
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
    </>
  );
};

const RevisionRow = ({
  revision,
  isNewest,
}: {
  revision: Revision;
  isNewest: boolean;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      data-testid={`revision-row-${revision.id}`}
      className="group flex items-center gap-2 border-b border-rule/60 py-2"
    >
      <span
        className={cn(
          'h-2 w-2 shrink-0 border border-ink',
          revision.pinned ? 'bg-ink' : 'bg-transparent',
        )}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            'font-serif text-[12px] text-ink',
            isNewest && 'font-medium',
          )}
        >
          {formatRevisionAge(revision.createdAt, t)}
        </div>
        <div className="truncate font-serif text-[11px] italic text-ink-3">
          {formatRevisionSubtitle(revision, t)}
        </div>
      </div>
      {isNewest && (
        <Eyebrow asChild size={9} tone="paper">
          <span className="bg-ink px-1.5 py-px">
            {t('inspector.history.now')}
          </span>
        </Eyebrow>
      )}
      <RevisionRowActions revision={revision} />
    </div>
  );
};
