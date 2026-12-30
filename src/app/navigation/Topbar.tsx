import { useSearchParams } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import { IconButton, MenuIcon } from '@dopamindlabs/writer-ui';
import type { Mode } from './ModeToggle/ModeToggle.types';
import { MobileNavDrawer } from './MobileNav';
import { DocBreadcrumb } from './Topbar/DocBreadcrumb';
import { TopbarTools } from './Topbar/TopbarTools';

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
      className="flex h-10 shrink-0 items-center gap-2 border-b border-rule bg-paper px-3 md:gap-3 md:px-4"
    >
      <IconButton
        data-testid="topbar-open-nav"
        icon={MenuIcon}
        iconSize="md"
        label={t('topbar.openNav')}
        onClick={() => { setMobileNavOpen(true); }}
        className="md:hidden"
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
