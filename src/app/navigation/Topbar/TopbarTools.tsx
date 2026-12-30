import { FocusToggle } from '@/app/navigation/ModeToggle/FocusToggle';
import type { TopbarToolsProps } from './Topbar.types';
import { TopbarLeftTools } from './TopbarLeftTools';
import { CitationsTrigger } from './CitationsTrigger';
import { InspectorToggle } from './InspectorToggle';

export const TopbarTools = (props: TopbarToolsProps) => {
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
    </>
  );
};
