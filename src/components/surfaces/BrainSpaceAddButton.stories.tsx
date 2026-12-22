import type { Meta, StoryObj } from '@storybook/react-vite';
import { NoteKind } from '@/db/schema';
import { BrainSpaceAddButton } from './BrainSpaceAddButton';

const meta = {
  title: 'Surfaces/BrainSpaceAddButton',
  component: BrainSpaceAddButton,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="relative h-[480px]">
        <Story />
      </div>
    ),
  ],
  args: { kinds: [NoteKind.Blank, NoteKind.Question], onAdd: () => undefined },
} satisfies Meta<typeof BrainSpaceAddButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
