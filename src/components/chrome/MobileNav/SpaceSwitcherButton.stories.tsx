import type { Meta, StoryObj } from '@storybook/react-vite';
import { SpaceSwitcherButton } from './SpaceSwitcherButton';

const meta = {
  title: 'Navigation/SpaceSwitcherButton',
  component: SpaceSwitcherButton,
  parameters: { layout: 'fullscreen', seed: 'basicSpace', viewport: { defaultViewport: 'mobile1' } },
  args: { spaceId: 's1' },
} satisfies Meta<typeof SpaceSwitcherButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
