import type { Meta, StoryObj } from '@storybook/react-vite';
import { NotFoundScreen } from './NotFoundScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Not found',
  component: NotFoundScreen,
  parameters: {
    layout: 'fullscreen',
    screen: null,
    route: '/no-such-page',
    seed: 'hollowmere',
  },
} satisfies Meta<typeof NotFoundScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
