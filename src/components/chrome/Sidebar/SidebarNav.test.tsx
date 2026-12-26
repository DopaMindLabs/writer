import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen, waitFor } from '@/test/test-utils';
import { db } from '@/db/db';
import { sampleDoc, sampleMetadata, sampleSection, sampleSpace } from '@/test/fixtures';
import type { Section } from '@/db/schema';
import { SidebarNav } from './SidebarNav';

const renderNav = (over: Partial<ComponentProps<typeof SidebarNav>> = {}) =>
  renderWithProviders(
    <SidebarNav
      spaceId="s1"
      activeDocId={null}
      sections={[sampleSection]}
      notesCount={0}
      onBrainSpace={false}
      onMediaLibrary={false}
      modeSuffix=""
      space={sampleSpace}
      {...over}
    />,
    { initialEntries: ['/s/s1'] },
  );

describe('SidebarNav', () => {
  it('renders the Documents navigation landmark and its sections', async () => {
    renderNav();
    expect(
      screen.getByRole('navigation', { name: 'Documents' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByTestId('sidebar-section-sec1-label'),
    ).toHaveTextContent('Drafts');
  });

  it('renders the documents that belong to the space', async () => {
    await db.docs.put(sampleDoc);
    renderNav();
    expect(await screen.findByTestId('sidebar-doc-d1')).toHaveTextContent(
      'Sample Doc',
    );
  });

  it('shows the add-section row when the template allows configuration', async () => {
    renderNav();
    expect(
      await screen.findByTestId('sidebar-add-section-trigger'),
    ).toBeInTheDocument();
  });

  it('hides the add-section row when no template has resolved', () => {
    renderNav({ space: undefined });
    expect(
      screen.queryByTestId('sidebar-add-section-trigger'),
    ).not.toBeInTheDocument();
  });

  it('renders the Workshop fallback when the sections lack a Workshop', async () => {
    renderNav({ notesCount: 3 });
    expect(
      await screen.findByTestId('sidebar-workshop-fallback-label'),
    ).toHaveTextContent('Workshop');
    expect(
      screen.getByTestId('sidebar-brain-space-link-count'),
    ).toHaveTextContent('3◦');
  });

  it('omits the fallback and links Brain space inline when a Workshop section exists', async () => {
    const workshop: Section = { ...sampleSection, id: 'sec-ws', label: 'Workshop' };
    renderNav({ sections: [workshop] });
    expect(
      await screen.findByTestId('sidebar-section-sec-ws'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('sidebar-workshop-fallback'),
    ).not.toBeInTheDocument();
    expect(screen.getAllByTestId('sidebar-brain-space-link')).toHaveLength(1);
  });

  it('lists notebooks under Workshop before ordinary documents', async () => {
    const workshop: Section = { ...sampleSection, id: 'sec-ws', label: 'Workshop' };
    await db.writerNotebooks.put({
      ...sampleMetadata('s1'),
      id: 'notebook-1',
      spaceId: 's1',
      title: 'Research notebook',
      createdAt: 1,
      updatedAt: 1,
    });
    renderNav({ sections: [workshop] });
    expect(await screen.findByTestId('sidebar-writer-notebook-notebook-1')).toHaveTextContent(
      'Research notebook',
    );
  });

  it('opens a notebook with the keyboard in a space with no stored notebooks or Workshop section', async () => {
    const user = userEvent.setup();
    await db.spaces.put(sampleSpace);
    renderNav();
    const starter = await screen.findByRole('button', { name: 'Notebook' });
    expect(await db.writerNotebooks.count()).toBe(0);
    starter.focus();
    await user.keyboard('{Enter}');
    const link = await screen.findByRole('link', { name: 'Notebook 0 pages' });
    const [book] = await db.writerNotebooks.toArray();
    expect(link).toHaveAttribute('href', '/s/s1/notebooks/' + book.id);
    await waitFor(() => { expect(link).toHaveAttribute('aria-current', 'page'); });
    expect(screen.queryByRole('button', { name: 'Notebook' })).toBeNull();
  });

  it('keeps the existing notebook visible without a Workshop section', async () => {
    await db.writerNotebooks.put({
      ...sampleMetadata(), id: 'existing', spaceId: 's1', title: 'Seminar', createdAt: 1, updatedAt: 1,
    });
    renderNav();
    expect(await screen.findByRole('link', { name: 'Seminar 0 pages' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Notebook' })).toBeNull();
    expect(await db.writerNotebooks.count()).toBe(1);
  });

  it('offers another attempt when the first notebook cannot be saved', async () => {
    const user = userEvent.setup();
    await db.spaces.put(sampleSpace);
    vi.spyOn(db.writerNotebooks, 'add').mockRejectedValueOnce(new Error('Quota'));
    renderNav({ sections: [{ ...sampleSection, label: 'Workshop' }] });
    const starter = await screen.findByRole('button', { name: 'Notebook' });
    await user.click(starter);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not create notebook');
    await user.click(starter);
    expect(await screen.findByRole('link', { name: 'Notebook 0 pages' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('creates a notebook from the Workshop menu', async () => {
    const user = userEvent.setup();
    const workshop: Section = { ...sampleSection, id: 'sec-ws', label: 'Workshop' };
    renderNav({ sections: [workshop] });

    await user.click(await screen.findByTestId('sidebar-section-sec-ws-menu'));
    await user.click(screen.getByRole('menuitem', { name: 'New notebook' }));

    await waitFor(async () => {
      expect(await db.writerNotebooks.where('spaceId').equals('s1').count()).toBe(1);
    });
  });
});
