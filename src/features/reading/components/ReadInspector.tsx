import type { Doc } from '@/core/database/schema';
import type { InspectorMode } from '@/core/state/ui';
import { DocInspector } from '@/features/document-inspector/components/DocInspector';
import { DocInspectorIcons } from '@/features/document-inspector/components/DocInspectorIcons';

export const ReadInspector = ({
  doc,
  inspectorMode,
  citationsDrawerOpen,
}: {
  doc: Doc | undefined;
  inspectorMode: InspectorMode;
  citationsDrawerOpen: boolean;
}) => {
  if (!doc || citationsDrawerOpen || inspectorMode === 'none') return null;
  if (inspectorMode === 'icons') return <DocInspectorIcons hideHistory />;
  return (
    <DocInspector docName={doc.name} docId={doc.id} hideHistory readOnly />
  );
};
