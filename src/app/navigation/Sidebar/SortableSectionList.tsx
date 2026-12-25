import { useTranslation } from 'react-i18next';
import {
  DndContext,
  SortableContext,
  closestCenter,
  pointerWithin,
  verticalListSortingStrategy,
  type Announcements,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from '@dopamindlabs/writer-ui/dnd';
import { VisuallyHidden } from '@dopamindlabs/writer-ui/VisuallyHidden';
import type { Doc, Section } from '@/core/database/schema';
import type { WriterNotebookSummary } from '@/features/notebook/hooks/useWriterNotebooks';
import type { AddController } from './Sidebar.types';
import { SortableSection } from './SortableSection';
import { useSortableSensors } from './useSortableSensors';
import { useSidebarDrag } from './useSidebarDrag';
import { useDragAnnounce } from './useDragAnnounce';
import { useHiddenLiveRegionHost } from './useHiddenLiveRegionHost';

/**
 * dnd-kit's default announcements read raw item ids, so they are silenced at
 * the source — every callback returns undefined, leaving its live region empty
 * — while the sidebar's own labelled announcer ({@link useDragAnnounce})
 * narrates drags in human-readable terms. The region also lives in an
 * `aria-hidden` host so its `role="status"` node never collides with the app's
 * own status regions (queries and announcers alike). The keyboard instructions
 * (`screenReaderInstructions` below) share that host, which loses nothing:
 * `aria-describedby` references are resolved into a control's accessible
 * description regardless of the target's visibility, exactly as dnd-kit's own
 * `display: none` instructions element relies on.
 */
const SILENT_ANNOUNCEMENTS: Announcements = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

const sidebarCollision = (sectionIds: readonly string[]): CollisionDetection => (args) => {
  // A section can be much taller than its header. Honor the document drop
  // beneath the pointer even when another row's center is closer.
  if (args.pointerCoordinates && !sectionIds.includes(String(args.active.id))) {
    const hits = pointerWithin(args);
    if (hits.length > 0) return hits;
  }
  return closestCenter(args);
};

interface SortableSectionListProps {
  topSections: Section[];
  docsForSection: Map<string, Doc[]>;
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
}

/**
 * One drag space for the whole nav: sections reorder among themselves and
 * documents reorder within or move across sections. Positions come from
 * {@link useSidebarDrag}, which keeps an optimistic order so a drop lands
 * without a flash while it persists.
 */
export const SortableSectionList = (props: SortableSectionListProps) => {
  const { t } = useTranslation('chrome');
  const sensors = useSortableSensors();
  const host = useHiddenLiveRegionHost();
  const { orderedSections, sectionIds, onDragStart, onDragEnd, onDragCancel } =
    useSidebarDrag(props.topSections, props.docsForSection);
  const { announcement, announceStart, announceEnd, announceCancel } =
    useDragAnnounce(props.topSections, props.docsForSection);

  const handleStart = (event: DragStartEvent): void => { announceStart(event); onDragStart(); };
  const handleEnd = (event: DragEndEvent): void => { announceEnd(event); onDragEnd(event); };
  const handleCancel = (event: DragCancelEvent): void => { announceCancel(event); onDragCancel(); };

  return (
    <DndContext
      id="sidebar-dnd"
      sensors={sensors}
      collisionDetection={sidebarCollision(sectionIds)}
      accessibility={{
        container: host,
        announcements: SILENT_ANNOUNCEMENTS,
        screenReaderInstructions: {
          draggable: t('sidebar.dragInstructions'),
        },
      }}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={handleCancel}
    >
      <VisuallyHidden aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
      <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
        {orderedSections.map(({ section, docs }) => (
          <SortableSection
            key={section.id}
            sec={section}
            docs={docs}
            spaceId={props.spaceId}
            activeDocId={props.activeDocId}
            onBrainSpace={props.onBrainSpace}
            onMediaLibrary={props.onMediaLibrary}
            notesCount={props.notesCount}
            notebooks={props.notebooks}
            activeNotebookId={props.activeNotebookId}
            canManage={props.canManage}
            docHref={props.docHref}
            startAdd={props.startAdd}
            onAddNotebook={props.onAddNotebook}
            add={props.add}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
};
