import { act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { db } from '@/db/db';
import { useUI } from '@/store/ui';
import { renderWithProviders, screen } from '@/test/test-utils';
import { sampleSection, seedBasicSpace } from '@/test/fixtures';
import { MobileDocMenu } from './MobileDocMenu';

const openMenu = async () => {
  await seedBasicSpace();
  await db.sections.put({ ...sampleSection, id: 'sec2', label: 'Finished', order: 1 });
  renderWithProviders(<MobileDocMenu docId="d1" />, { initialEntries: ['/s/s1/d/d1'] });
  await act(async () => {
    useUI.getState().setMobileDocMenuOpen(true);
    await Promise.resolve();
  });
  return screen.findByTestId('mobile-doc-menu');
};

describe('MobileDocMenu', () => {
  beforeEach(() => {
    act(() => {
      useUI.getState().setMobileDocMenuOpen(false);
      useUI.getState().setMobileInspectorOpen(false);
      useUI.getState().setVersionModalOpen(false);
      useUI.getState().setSaveVersionOpen(false);
    });
  });

  it('is titled with the document name', async () => {
    await openMenu();
    expect(screen.getByRole('dialog', { name: 'Sample Doc' })).toBeInTheDocument();
  });

  it.each([
    ['doc-menu-info', 'info'],
    ['doc-menu-outline', 'outline'],
  ])('opens the inspector from %s', async (row, section) => {
    await openMenu();
    await userEvent.click(screen.getByTestId(row));
    expect(useUI.getState().mobileInspectorOpen).toBe(true);
    expect(useUI.getState().inspectorSection).toBe(section);
    expect(useUI.getState().mobileDocMenuOpen).toBe(false);
  });

  it('opens version history and the save dialog', async () => {
    await openMenu();
    await userEvent.click(screen.getByTestId('doc-menu-history'));
    expect(useUI.getState().versionModalOpen).toBe(true);
    act(() => { useUI.getState().setMobileDocMenuOpen(true); });
    await userEvent.click(await screen.findByTestId('doc-menu-save'));
    expect(useUI.getState().saveVersionOpen).toBe(true);
  });

  it('renames in place and refuses an empty name', async () => {
    await openMenu();
    await userEvent.click(screen.getByTestId('doc-menu-rename'));
    const input = screen.getByTestId('doc-menu-rename-input');
    await userEvent.clear(input);
    expect(screen.getByTestId('doc-menu-rename-save')).toBeDisabled();
    await userEvent.type(input, 'Chapter one{Enter}');
    await waitFor(async () => {
      expect((await db.docs.get('d1'))?.name).toBe('Chapter one');
    });
    expect(useUI.getState().mobileDocMenuOpen).toBe(false);
  });

  it('moves the document to another section', async () => {
    await openMenu();
    await userEvent.click(await screen.findByTestId('doc-menu-move'));
    expect(await screen.findByTestId('doc-menu-move-sec1')).toHaveAttribute('aria-current', 'true');
    await userEvent.click(screen.getByTestId('doc-menu-move-sec2'));
    await waitFor(async () => {
      expect((await db.docs.get('d1'))?.sectionId).toBe('sec2');
    });
  });

  it('asks before deleting', async () => {
    await openMenu();
    await userEvent.click(screen.getByTestId('doc-menu-delete'));
    expect(await screen.findByRole('dialog', { name: /delete/i })).toBeInTheDocument();
    expect(await db.docs.get('d1')).toBeDefined();
  });

  describe('snapshot', () => {
    it('should match the open menu', async () => {
      const sheet = await openMenu();
      await screen.findByTestId('doc-menu-move');
      expect(sheet).toMatchSnapshot();
    });
  });
});
