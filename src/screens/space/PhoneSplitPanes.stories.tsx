import type { Meta, StoryObj } from '@storybook/react-vite';
import { PhoneSplitPanes } from './PhoneSplitPanes';

const meta = {
  title: 'Screens/PhoneSplitPanes',
  component: PhoneSplitPanes,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="flex h-[640px] flex-col">
        <Story />
      </div>
    ),
  ],
  args: {
    backTo: '/',
    leftName: 'Method',
    rightName: 'Brain space',
    leftContent: <p className="p-5">The document.</p>,
    rightHeader: <span className="py-2">Right side picker</span>,
    rightContent: <p className="p-5">The other side.</p>,
  },
} satisfies Meta<typeof PhoneSplitPanes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
