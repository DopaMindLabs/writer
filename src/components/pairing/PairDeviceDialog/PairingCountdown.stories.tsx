import type { Meta, StoryObj } from '@storybook/react-vite';
import { PairingCountdown } from './PairingCountdown';

const meta = {
  title: 'Pairing/PairingCountdown',
  component: PairingCountdown,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PairingCountdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FreshCode: Story = { args: { expiresAt: Date.now() + 300_000 } };
export const LastMinute: Story = { args: { expiresAt: Date.now() + 42_000 } };
