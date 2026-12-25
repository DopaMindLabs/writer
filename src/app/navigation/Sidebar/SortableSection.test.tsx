import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import { DndContext, useSortable } from '@dopamindlabs/writer-ui/dnd';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { sampleDoc, sampleSection } from '@/shared/testing/fixtures/fixtures';
import type { AddController } from './Sidebar.types';
import { SortableSection } from './SortableSection';

const useSortableSpy = vi.hoisted(() => vi.fn());
vi.mock('@dopamindlabs/writer-ui/dnd', async (orig) => {
  const real = await orig<typeof import('@dopamindlabs/writer-ui/dnd')>();
  return {
    ...real,
    useSortable: (args: Parameters<typeof useSortable>[0]) => {
      useSortableSpy(args);
      return real.useSortable(args);
    },
  };
});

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

  it.each([
    { label: 'Drafts', canManage: true, draggable: true, droppable: true },
    { label: 'Workshop', canManage: true, draggable: false, droppable: true },
    { label: 'Drafts', canManage: false, draggable: false, droppable: false },
  ])('sets drag and drop permissions for $label with canManage=$canManage', ({
    label, canManage, draggable, droppable,
  }) => {
    renderSection({ sec: { ...sampleSection, label }, canManage });

    const header = screen.getByTestId('sidebar-section-sec1-header');
    expect(header.classList.contains('cursor-grab')).toBe(draggable);
    expect(useSortableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        id: sampleSection.id,
        disabled: { draggable: !draggable, droppable: !droppable },
      }),
    );
  });
});
