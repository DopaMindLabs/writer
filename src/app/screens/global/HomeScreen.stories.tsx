import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HomeScreen } from './HomeScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Home',
  component: HomeScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Home,
    route: routes.home(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof HomeScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSpaces: Story = {};

export const FirstVisit: Story = { parameters: { seed: 'blank' } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
