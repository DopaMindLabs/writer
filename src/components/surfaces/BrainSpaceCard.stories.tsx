import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleNote } from '@/test/fixtures';
import { BrainSpaceCard } from './BrainSpaceCard';

const meta = {
  title: 'Surfaces/BrainSpaceCard',
  component: BrainSpaceCard,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="relative h-[480px]">
        <Story />
      </div>
    ),
  ],
  args: { note: sampleNote, attachments: [], onOpen: () => undefined },
} satisfies Meta<typeof BrainSpaceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
