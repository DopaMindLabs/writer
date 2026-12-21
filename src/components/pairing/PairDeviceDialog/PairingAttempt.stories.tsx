import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { PairingError, PairingErrorCode } from 'writer-sync/pairing';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { PairingAttempt } from './PairingAttempt';

const meta = {
  title: 'Pairing/PairingAttempt',
  component: PairingAttempt,
  args: { open: true, retry: fn() },
  decorators: [(Story) => <Dialog open><DialogContent><Story /></DialogContent></Dialog>],
} satisfies Meta<typeof PairingAttempt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expired: Story = {
  args: { createSignaller: () => Promise.reject(new PairingError(PairingErrorCode.Expired)) },
};
