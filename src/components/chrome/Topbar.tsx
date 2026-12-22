import { useSearchParams } from 'react-router-dom';
import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Quote, Menu, MoreHorizontal, Search, PanelRight } from '@/components/libs/icons';
import { renameDoc } from '@/lib/docs';
import { useUI } from '@/store/ui';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { IconButton } from '@/components/ui/icon';
import { Link } from '@/components/ui/Link';
import { TextField } from '@/components/ui/TextField';
import { ComingSoon } from '@/components/settings/ComingSoon';
import { routes } from '@/lib/routes';
import { ModeTabs, FocusToggle, type Mode } from './ModeToggle';
import { MobileNavDrawer } from './MobileNav';
import { cn } from '@/lib/utils';

interface BaseTopbarProps {
  spaceId: string;
  docId: string | null;
  docName?: string;
  spaceName?: string;
  fallbackDocId?: string | null;
  /** Optional slot rendered before the crumb (e.g. the reader thumbnail toggle). */
  leading?: ReactNode;
  /** Optional slot rendered after the mode switcher (e.g. the reader panel toggle). */
  trailing?: ReactNode;
  /** Muted continuation appended after the doc name (e.g. the reader page readout). */
  crumbSuffix?: string;
}

type TopbarProps =
  | (BaseTopbarProps & { surface?: 'editor'; mode: Mode })
  | (BaseTopbarProps & { surface: 'citations'; mode: Mode })
  | (BaseTopbarProps & { surface: 'notebook'; mode?: never });

interface DocBreadcrumbProps {
  docId: string | null;
  docName?: string;
  spaceName?: string;
  focus: boolean;
  crumbSuffix?: string;
}

interface EditableDocNameProps {
  docId: string | null;
  docName: string;
}

const EditableDocName = ({ docId, docName }: EditableDocNameProps) => {
  const { t } = useTranslation('chrome');
  const [editingDoc, setEditingDoc] = useState(false);
  const [draftDocName, setDraftDocName] = useState(docName);

  useEffect(() => {
    if (!editingDoc) setDraftDocName(docName);
  }, [docName, editingDoc]);

  const commitDocName = async () => {
    setEditingDoc(false);
    if (!docId) return;
    const next = draftDocName.trim();
    if (!next || next === docName) return;
    await renameDoc(docId, next);
  };

  const onDocKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraftDocName(docName);
      setEditingDoc(false);
    }
  };

  if (editingDoc) {
    return (
      <TextField
        data-testid="topbar-doc-name-input"
        variant="bare"
        autoFocus
        value={draftDocName}
        onChange={(e) => { setDraftDocName(e.target.value); }}
        onBlur={() => { void commitDocName(); }}
        onFocus={(e) => { e.currentTarget.select(); }}
        onKeyDown={onDocKeyDown}
        aria-label={t('topbar.renameDoc')}
        className="w-40 font-serif text-[14px] font-medium"
      />
    );
  }
  return (
    <button
      data-testid="topbar-doc-name"
      type="button"
      onDoubleClick={() => { if (docId) setEditingDoc(true); }}
      disabled={!docId}
      title={docId ? t('topbar.renameDoc') : undefined}
      className="min-w-0 cursor-text truncate text-left font-medium text-ink hover:text-ink"
    >
      {docName}
    </button>
  );
};

const DocBreadcrumb = ({
  docId,
  docName,
  spaceName,
  focus,
  crumbSuffix,
}: DocBreadcrumbProps) => {
  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-1.5 font-serif text-[14px] text-ink-3 max-md:px-1 max-md:text-[17px]',
        focus && 'max-md:hidden',
      )}
    >
      {!focus && <span className="hidden md:inline">{spaceName ?? '…'}</span>}
      {docName && (
        <>
          {!focus && (
            <span className="hidden text-ink-4 md:inline">/</span>
          )}
          <EditableDocName docId={docId} docName={docName} />
          {crumbSuffix && (
            <span
              data-testid="topbar-crumb-suffix"
              className="hidden shrink-0 text-ink-3 md:inline"
            >
              {crumbSuffix}
            </span>
          )}
        </>
      )}
    </div>
  );
};

interface CitationsTriggerProps {
  spaceId: string;
  focus: boolean;
  onCitations: boolean;
}

const CitationsTrigger = ({
  spaceId,
  focus,
  onCitations,
}: CitationsTriggerProps) => {
  const { t } = useTranslation('chrome');
  const openCitationsDrawer = useUI((s) => s.openCitationsDrawer);

  const citeContent = focus ? (
    <Quote className="h-3.5 w-3.5" />
  ) : (
    <span>{t('topbar.citations')}</span>
  );
  const citeBaseClass = focus
    ? 'hidden h-7 w-7 items-center justify-center rounded-md transition-colors md:inline-flex'
    : 'hidden items-center rounded-md px-2 py-1 font-sans text-[12px] lowercase transition-colors md:inline-flex';
  const citeRestClass = onCitations
    ? 'text-ink hover:bg-paper-2'
    : 'text-ink-3 hover:bg-paper-2 hover:text-ink';

  const trigger = onCitations ? (
    <Link
      to={routes.citations(spaceId)}
      data-tour="tour-topbar-citations"
      data-testid="topbar-citations"
      aria-label={t('topbar.citations')}
      className={cn(citeBaseClass, citeRestClass)}
    >
      {citeContent}
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => { openCitationsDrawer(); }}
      data-tour="tour-topbar-citations"
      data-testid="topbar-citations"
      aria-label={t('topbar.citations')}
      className={cn(citeBaseClass, citeRestClass)}
    >
      {citeContent}
    </button>
  );

  if (!focus) return trigger;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent side="bottom">{t('topbar.citations')}</TooltipContent>
    </Tooltip>
  );
};

const InspectorToggle = () => {
  const { t } = useTranslation('chrome');
  const inspectorMode = useUI((s) => s.inspectorMode);
  const toggleInspector = useUI((s) => s.toggleInspector);
  const inspectorOpen = inspectorMode !== 'none';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton
          data-testid="topbar-inspector-toggle"
          icon={PanelRight}
          label={t('topbar.inspector')}
          active={inspectorOpen}
          strokeWidth={inspectorOpen ? 2.6 : 2}
          onClick={toggleInspector}
          className="hidden md:inline-flex"
        />
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {t('topbar.inspector')}
      </TooltipContent>
    </Tooltip>
  );
};

/** Phone only: the inspector, history and document actions share one sheet. */
const DocMenuButton = () => {
  const { t } = useTranslation('chrome');
  const setOpen = useUI((s) => s.setMobileDocMenuOpen);
  return (
    <IconButton
      data-testid="topbar-doc-menu"
      icon={MoreHorizontal}
      label={t('docMenu.open')}
      onClick={() => { setOpen(true); }}
      className="md:hidden"
    />
  );
};

interface TopbarToolsProps {
  spaceId: string;
  docId: string | null;
  mode: Mode;
  fallbackDocId?: string | null;
  focus: boolean;
  onCitations: boolean;
}

const TopbarLeftTools = ({
  spaceId,
  docId,
  mode,
  fallbackDocId,
  focus,
  onCitations,
}: TopbarToolsProps) => {
  const { t } = useTranslation('chrome');
  return (
    <>
      {!onCitations && (
        <div
          data-tour="tour-topbar-modes"
          className="hidden items-center md:inline-flex"
        >
          <ModeTabs
            mode={mode}
            spaceId={spaceId}
            docId={docId}
            fallbackDocId={fallbackDocId}
          />
        </div>
      )}
      {!focus && !onCitations && (
        <span className="hidden h-3.5 w-px bg-rule md:inline-block" aria-hidden />
      )}
      {!focus && (
        <ComingSoon hint={t('topbar.findInDoc')} side="bottom" className="hidden md:inline-flex">
          <span
            aria-label={t('topbar.findInDoc')}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-3"
          >
            <Search className="h-3.5 w-3.5" />
          </span>
        </ComingSoon>
      )}
    </>
  );
};

const TopbarTools = (props: TopbarToolsProps) => {
  const { spaceId, docId, mode, focus, onCitations } = props;
  const showInspector =
    !focus && !onCitations && docId && (mode === 'write' || mode === 'read');
  const showFocusToggle = !onCitations && (mode === 'dump' || docId);

  return (
    <>
      <TopbarLeftTools {...props} />
      <CitationsTrigger spaceId={spaceId} focus={focus} onCitations={onCitations} />
      {showFocusToggle && (
        <FocusToggle mode={mode} spaceId={spaceId} docId={docId} />
      )}
      {showInspector && <InspectorToggle />}
      {showInspector && <DocMenuButton />}
    </>
  );
};

export const Topbar = (props: TopbarProps) => {
  const { spaceId, docId, docName, spaceName, fallbackDocId, leading, trailing, crumbSuffix } = props;
  const { t } = useTranslation('chrome');
  const [searchParams] = useSearchParams();
  const focus = searchParams.get('focus') === '1';
  const setMobileNavOpen = useUI((s) => s.setMobileNavOpen);
  const inspectorMode = useUI((s) => s.inspectorMode);
  const setInspectorMode = useUI((s) => s.setInspectorMode);
  const onCitations = props.surface === 'citations';
  const notebookSurface = props.surface === 'notebook';

  useEffect(() => {
    if (focus && inspectorMode !== 'none') setInspectorMode('none');
  }, [focus, inspectorMode, setInspectorMode]);

  return (
    <header
      data-testid="topbar"
      className={cn(
        'flex h-[calc(3.25rem+env(safe-area-inset-top))] shrink-0 items-center border-b border-rule bg-paper px-1 pt-[env(safe-area-inset-top)] md:h-10 md:gap-3 md:px-4 md:pt-0',
        focus && 'max-md:border-b-0',
      )}
    >
      <IconButton
        data-testid="topbar-open-nav"
        icon={Menu}
        iconSize="md"
        label={t('topbar.openNav')}
        onClick={() => { setMobileNavOpen(true); }}
        className={focus ? 'hidden' : 'md:hidden'}
      />
      {leading}
      <DocBreadcrumb
        docId={docId}
        docName={docName}
        spaceName={spaceName}
        focus={focus}
        crumbSuffix={crumbSuffix}
      />
      <div className="flex-1" />
      {!notebookSurface && (
        <TopbarTools
          spaceId={spaceId}
          docId={docId}
          mode={props.mode}
          fallbackDocId={fallbackDocId}
          focus={focus}
          onCitations={onCitations}
        />
      )}
      {trailing}
      <MobileNavDrawer spaceId={spaceId} activeDocId={docId} />
    </header>
  );
};
