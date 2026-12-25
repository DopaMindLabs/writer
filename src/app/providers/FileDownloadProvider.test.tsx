import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';
import { FileDownloadProvider } from './FileDownloadProvider';

const payload = new Blob(['Draft']);
const SaveButton = () => {
  const save = useFileDownload();
  return <button onClick={() => { void save(payload, 'draft.zip'); }}>Save</button>;
};

const renderSave = (save: () => Promise<boolean>) => {
  renderWithProviders(
    <FileDownloadProvider save={save}>
      <SaveButton />
    </FileDownloadProvider>,
  );
  return screen.getByRole('button', { name: 'Save' });
};

describe('FileDownloadProvider', () => {
  it.each([true, false])('passes the original bytes and accepts a save result of %s', async (result) => {
    const save = vi.fn().mockResolvedValue(result);
    await userEvent.click(renderSave(save));
    expect(save).toHaveBeenCalledWith(payload, 'draft.zip');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reports a write error without exposing paths and clears it on retry', async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error('/private/path')).mockResolvedValue(true);
    const button = renderSave(save);
    await userEvent.click(button);
    const error = await screen.findByRole('alert');
    expect(screen.getByTestId('notice-dock')).toContainElement(error);
    expect(error).toHaveTextContent('Could not save the export');
    expect(error).not.toHaveTextContent('/private/path');
    await userEvent.click(button);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('notice-dock')).not.toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('lets a keyboard user dismiss an error', async () => {
    const user = userEvent.setup();
    const button = renderSave(vi.fn().mockRejectedValue(new Error('disk full')));
    await user.click(button);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('notice-dock')).not.toBeInTheDocument();
  });
});
