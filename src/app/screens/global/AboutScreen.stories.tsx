import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { AboutScreen } from './AboutScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/About',
  component: AboutScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.About,
    route: routes.about(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof AboutScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
