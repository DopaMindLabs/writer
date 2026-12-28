import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Dialog, DialogContent } from '@dopamindlabs/writer-ui';
import { CloudKeyConflictEraseStep } from './CloudKeyConflictEraseStep';

const meta = {
  tags: ['!autodocs'],
  title: 'Settings/Cloud/CloudKeyConflictEraseStep',
  component: CloudKeyConflictEraseStep,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <Dialog open>
        <DialogContent closeLabel="Close">
          <Story />
        </DialogContent>
      </Dialog>
    ),
  ],
  args: {
    error: null,
    busy: false,
    eraseWord: 'ERASE',
    confirmValue: '',
    canErase: false,
    onConfirmValue: fn(),
    onBack: fn(),
    onErase: fn(),
  },
} satisfies Meta<typeof CloudKeyConflictEraseStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Locked: Story = {};

export const Ready: Story = { args: { confirmValue: 'ERASE', canErase: true } };

export const Failed: Story = {
  args: { confirmValue: 'ERASE', canErase: true, error: 'The account could not be reached.' },
};
