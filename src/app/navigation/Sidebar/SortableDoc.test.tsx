import type { ComponentProps } from 'react';
import { DndContext } from '@dopamindlabs/writer-ui/dnd';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import type { Doc } from '@/core/database/schema';
import { sampleMetadata } from '@/shared/testing/fixtures/fixtures';
import { SortableDoc } from './SortableDoc';

const makeDoc = (over: Partial<Doc> = {}): Doc => ({
  ...sampleMetadata(),
  id: 'd1',
  spaceId: 's1',
  sectionId: 'sec1',
  name: 'Sample Doc',
  body: '',
  meta: { wordCount: 0 },
  updatedAt: 0,
  ...over,
});

const renderDoc = (
  over: Partial<ComponentProps<typeof SortableDoc>> = {},
) =>
  renderWithProviders(
    <DndContext>
      <SortableDoc doc={makeDoc()} href="/s/s1/d/d1" active={false} canManage {...over} />
    </DndContext>,
    { initialEntries: ['/s/s1'] },
  );

describe('SortableDoc', () => {
  it('renders the manageable document with a grab surface and no active drag', () => {
    renderDoc();
    const wrapper = screen.getByTestId('sidebar-doc-d1-sortable');
    expect(wrapper).not.toHaveAttribute('data-dragging');
    expect(wrapper).toHaveClass('cursor-grab');
    expect(screen.getByTestId('sidebar-doc-d1')).toHaveTextContent('Sample Doc');
  });

  it('links the row to the provided href', () => {
    renderDoc({ href: '/s/s1/d/d1/read' });
    expect(screen.getByTestId('sidebar-doc-d1')).toHaveAttribute(
      'href',
      '/s/s1/d/d1/read',
    );
  });

  it('marks the row active through its document link', () => {
    renderDoc({ active: true });
    expect(screen.getByTestId('sidebar-doc-d1-name')).toHaveClass('font-medium');
  });

  it('omits the grab surface when management is disabled', () => {
    renderDoc({ canManage: false });
    expect(
      screen.getByTestId('sidebar-doc-d1-sortable'),
    ).not.toHaveClass('cursor-grab');
  });
});
