import type { Meta, StoryObj } from '@storybook/react-vite';
import { db } from '@/core/database/db';
import { samplePdf } from '@/shared/testing/fixtures/mediaFixture';
import { BrainSpacePdfSource } from './BrainSpacePdfSource';

const meta = {
  title: 'Surfaces/BrainSpacePdfSource',
  component: BrainSpacePdfSource,
  args: { spaceId: 'pdf-story' },
  decorators: [(Story) => <div className="w-40 bg-paper"><Story /></div>],
} satisfies Meta<typeof BrainSpacePdfSource>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Linked: Story = {
  args: { mediaId: 'paper' },
  beforeEach: async () => {
    await db.media.put({ ...samplePdf, id: 'paper', spaceId: 'pdf-story', name: 'Research notes and references.pdf' });
    return async () => { await db.media.delete('paper'); };
  },
};

export const Unavailable: Story = {};
