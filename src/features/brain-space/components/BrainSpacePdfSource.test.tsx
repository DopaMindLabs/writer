import { renderWithProviders, screen } from '@/shared/testing/test-utils';
import { db } from '@/core/database/db';
import { samplePdf } from '@/shared/testing/fixtures/mediaFixture';
import { BrainSpacePdfSource } from './BrainSpacePdfSource';

describe('BrainSpacePdfSource', () => {
  it('shows the local name and removes the action when the PDF disappears', async () => {
    await db.media.put(samplePdf);
    renderWithProviders(<BrainSpacePdfSource spaceId="s1" mediaId="m1" />);
    expect(await screen.findByText('Paper.pdf')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Open linked PDF' })).toHaveAccessibleDescription('Paper.pdf');
    await db.media.delete('m1');
    expect(await screen.findByText('PDF unavailable')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not expose the file name of a different space', async () => {
    await db.media.put(samplePdf);
    renderWithProviders(<BrainSpacePdfSource spaceId="s2" mediaId="m1" />);
    expect(await screen.findByText('PDF unavailable')).toBeVisible();
    expect(screen.queryByText('Paper.pdf')).not.toBeInTheDocument();
  });
});
