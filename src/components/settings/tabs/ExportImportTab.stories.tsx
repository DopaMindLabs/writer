import type { Meta, StoryObj } from '@storybook/react-vite';
import { ExportImportTab } from './ExportImportTab';

const meta = {
  title: 'Settings/Tabs/ExportImportTab',
  component: ExportImportTab,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="max-w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExportImportTab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
