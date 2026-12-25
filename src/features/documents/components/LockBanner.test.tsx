import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render } from '@/shared/testing/test-utils';
import { sampleMetadata } from '@/shared/testing/fixtures/fixtures';
import type { Doc } from '@/core/database/schema';

vi.mock('@/features/documents/services', () => ({
  setDocStatus: vi.fn(async () => {}),
}));

const { setDocStatus } = await import('@/features/documents/services');
const { LockBanner } = await import('./LockBanner');

const doc: Doc = {
  ...sampleMetadata(),
  id: 'd1',
  spaceId: 's1',
  sectionId: 'sec1',
  name: 'Locked Doc',
  body: '',
  meta: { wordCount: 0 },
  updatedAt: 0,
};

describe('LockBanner', () => {
  beforeEach(() => {
    vi.mocked(setDocStatus).mockClear();
  });

  it('renders the lock notice', () => {
    const { getByTestId } = render(<LockBanner doc={doc} />);
    expect(getByTestId('doc-lock-banner')).toBeInTheDocument();
  });

  it('returns the document to draft from the unlock action', async () => {
    const { getByRole } = render(<LockBanner doc={doc} />);
    await userEvent.click(getByRole('button', { name: /unlock to edit/i }));
    expect(setDocStatus).toHaveBeenCalledWith('d1', 'draft');
  });
});
