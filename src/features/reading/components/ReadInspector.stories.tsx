import type { Meta, StoryObj } from '@storybook/react-vite';
import { useUI } from '@/core/state/ui';
import { sampleDoc } from '@/shared/testing/fixtures/fixtures';
import { ReadInspector } from './ReadInspector';

const meta = {
  title: 'Reading/ReadInspector',
  component: ReadInspector,
  args: { doc: sampleDoc, inspectorMode: 'expanded', citationsDrawerOpen: false },
  parameters: { layout: 'fullscreen', seed: 'basicSpace' },
  decorators: [
    (Story) => (
      <div className="flex h-[480px] justify-end">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReadInspector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};
export const Info: Story = {
  beforeEach: () => {
    const { inspectorSection } = useUI.getState();
    useUI.setState({ inspectorSection: 'info' });
    return () => { useUI.setState({ inspectorSection }); };
  },
};
export const Icons: Story = { args: { inspectorMode: 'icons' } };
