import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleNote } from '@/test/fixtures';
import { BrainSpaceColumn } from './BrainSpaceColumn';

const meta = {
  title: 'Surfaces/BrainSpaceColumn',
  component: BrainSpaceColumn,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="relative h-[480px]">
        <Story />
      </div>
    ),
  ],
  args: { notes: [sampleNote], attachmentsByNote: new Map(), onOpen: () => undefined },
} satisfies Meta<typeof BrainSpaceColumn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
