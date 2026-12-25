import { isWorkshopSection } from '@/features/sections/services';
import type { Doc, Section } from '@/core/database/schema';
import type { WriterNotebookSummary } from '@/features/notebook/hooks/useWriterNotebooks';
import type { AddController, DragActivator } from './Sidebar.types';
import { SectionHeader } from './SectionHeader';
import { WorkshopLinks } from '@/app/navigation/WorkshopLinks';
import { SortableDocList } from './SortableDocList';
import { MaybeAddInput } from './MaybeAddInput';
import { SectionEmpty } from './SectionEmpty';
import { WriterNotebookLink } from './WriterNotebookLink';

interface SidebarSectionProps {
  sec: Section;
  docs: Doc[];
  spaceId: string;
  activeDocId: string | null;
  onBrainSpace: boolean;
  onMediaLibrary: boolean;
  notesCount: number;
  notebooks: readonly WriterNotebookSummary[];
  activeNotebookId: string | null;
  canManage: boolean;
  docHref: (docId: string) => string;
  startAdd: (sectionId: string, parentLabel: string, subLabel: string | null) => void;
  onAddNotebook: () => void;
  add: AddController;
  dragActivator?: DragActivator;
}

export const SidebarSection = ({
  sec,
  docs,
  spaceId,
  activeDocId,
  onBrainSpace,
  onMediaLibrary,
  notesCount,
  notebooks,
  activeNotebookId,
  canManage,
  docHref,
  startAdd,
  onAddNotebook,
  add,
  dragActivator,
}: SidebarSectionProps) => {
  const isWorkshop = isWorkshopSection(sec);
  const showEmpty = docs.length === 0 && add.adding?.sectionId !== sec.id;
  const containsActiveDoc = docs.some((d) => d.id === activeDocId);
  return (
    <div data-testid={`sidebar-section-${sec.id}`} className="mb-2">
      <SectionHeader
        section={sec}
        docCount={docs.length}
        containsActiveDoc={containsActiveDoc}
        canManage={canManage}
        onAdd={() => { startAdd(sec.id, sec.label, null); }}
        onAddNotebook={onAddNotebook}
        dragActivator={dragActivator}
      />
      {isWorkshop && (
        <WorkshopLinks
          spaceId={spaceId}
          onBrainSpace={onBrainSpace}
          onMediaLibrary={onMediaLibrary}
          notesCount={notesCount}
        />
      )}
      {isWorkshop && notebooks.map(({ notebook, pageCount }) => (
        <WriterNotebookLink
          key={notebook.id}
          notebook={notebook}
          pageCount={pageCount}
          active={notebook.id === activeNotebookId}
        />
      ))}
      <SortableDocList
        docs={docs}
        activeDocId={activeDocId}
        canManage={canManage}
        docHref={docHref}
      />
      <MaybeAddInput sectionId={sec.id} add={add} />
      {showEmpty && <SectionEmpty sectionId={sec.id} />}
    </div>
  );
};
