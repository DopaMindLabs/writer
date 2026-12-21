import type { Meta, StoryObj } from '@storybook/react-vite';
import { PairingReplyCopy } from './PairingReplyCopy';

const meta = {
  title: 'Pairing/PairingReplyCopy',
  component: PairingReplyCopy,
  args: { symbols: ['W1:demo:1/1:example'] },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PairingReplyCopy>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CopyReply: Story = {};
export const MultipleSymbols: Story = {
  args: { symbols: ['W1:demo:1/2:first', 'W1:demo:2/2:second'] },
};
