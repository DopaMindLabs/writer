import type { Meta, StoryObj } from '@storybook/react-vite';
import { CanvasPendingHint } from './CanvasPendingHint';

const meta = {
  title: 'Surfaces/CanvasPendingHint',
  component: CanvasPendingHint,
  decorators: [
    (Story) => (
      <div className="relative h-64 w-[420px] border border-rule bg-paper">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CanvasPendingHint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
