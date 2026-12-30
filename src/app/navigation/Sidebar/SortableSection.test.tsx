import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { DndContext, pointerWithin, type DragEndEvent } from '@dopamindlabs/writer-ui/dnd';
import { act, fireEvent, renderWithProviders, screen } from '@/shared/testing/test-utils';
import { sampleDoc, sampleSection } from '@/shared/testing/fixtures/fixtures';
import type { AddController } from './Sidebar.types';
import { SortableDoc } from './SortableDoc';
import { SortableSection } from './SortableSection';

const idleAdd = (): AddController => ({
  adding: null,
  inputRef: { current: null },
  onChange: vi.fn(),
  onKeyDown: vi.fn(),
  onBlur: vi.fn(),
});

const baseProps = (): ComponentProps<typeof SortableSection> => ({
  sec: sampleSection,
  docs: [sampleDoc],
  spaceId: 's1',
  activeDocId: null,
  onBrainSpace: false,
  onMediaLibrary: false,
  notesCount: 0,
  notebooks: [],
  activeNotebookId: null,
  canManage: true,
  docHref: (id: string) => `/s/s1/d/${id}`,
  startAdd: vi.fn(),
  onAddNotebook: vi.fn(),
  add: idleAdd(),
});

const renderSection = (
  over: Partial<ComponentProps<typeof SortableSection>> = {},
) =>
  renderWithProviders(
    <DndContext>
      <SortableSection {...baseProps()} {...over} />
    </DndContext>,
    { initialEntries: ['/s/s1'] },
  );

describe('SortableSection', () => {
  it('shows the section and its documents without a drag marker while idle', () => {
    renderSection();
    expect(
      screen.getByTestId('sidebar-section-sec1-sortable'),
    ).not.toHaveAttribute('data-dragging');
    expect(screen.getByTestId('sidebar-section-sec1-label')).toHaveTextContent(
      'Drafts',
    );
    expect(screen.getByTestId('sidebar-doc-d1')).toHaveTextContent('Sample Doc');
  });

  describe.each([
    { label: 'Drafts', canManage: true, draggable: true, droppable: true },
    { label: 'Workshop', canManage: true, draggable: false, droppable: true },
    { label: 'Drafts', canManage: false, draggable: false, droppable: false },
  ])('$label with canManage=$canManage', ({
    label, canManage, draggable, droppable,
  }) => {
    const sec = { ...sampleSection, label };

    it('allows keyboard pickup only for movable sections', async () => {
      const user = userEvent.setup();
      renderSection({ sec, canManage });
      const header = screen.getByTestId('sidebar-section-sec1-header');
      const section = screen.getByTestId('sidebar-section-sec1-sortable');
      expect(header.classList.contains('cursor-grab')).toBe(draggable);
      header.focus();
      await act(() => user.keyboard('[Space]'));
      expect(section.hasAttribute('data-dragging')).toBe(draggable);
      await act(() => user.keyboard('[Escape]'));
      expect(section).not.toHaveAttribute('data-dragging');
    });

    it('accepts a document drop only when management is enabled', () => {
      const onDragEnd = vi.fn<(event: DragEndEvent) => void>();
      renderWithProviders(
        <DndContext collisionDetection={pointerWithin} onDragEnd={onDragEnd}>
          <SortableDoc doc={sampleDoc} href="/s/s1/d/d1" active={false} canManage />
          <SortableSection {...baseProps()} sec={sec} docs={[]} canManage={canManage} />
        </DndContext>,
      );
      const source = screen.getByTestId('sidebar-doc-d1-sortable');
      const target = screen.getByTestId('sidebar-section-sec1-sortable');
      // jsdom has no layout. Give the empty section a box for pointer hit testing.
      vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 100, 200, 40));
      fireEvent.pointerDown(source, { isPrimary: true, button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerMove(target, { clientX: 10, clientY: 120 });
      fireEvent.pointerUp(target);
      expect(onDragEnd).toHaveBeenCalledOnce();
      const [[drop]] = onDragEnd.mock.calls;
      expect(drop.active.id).toBe(sampleDoc.id);
      expect(drop.over?.id).toBe(droppable ? sec.id : undefined);
    });
  });
});
