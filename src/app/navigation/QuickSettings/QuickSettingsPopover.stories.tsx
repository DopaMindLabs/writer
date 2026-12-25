import type { Meta, StoryObj } from '@storybook/react-vite';
import { Popover } from '@dopamindlabs/writer-ui/popover';
import { QuickSettingsPopover } from './QuickSettingsPopover';

const meta = {
  title: 'Navigation/QuickSettingsPopover',
  component: QuickSettingsPopover,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Popover open>
        <div className="border border-rule">
          <Story />
        </div>
      </Popover>
    ),
  ],
} satisfies Meta<typeof QuickSettingsPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
