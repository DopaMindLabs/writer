import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { TemplatesScreen } from './TemplatesScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/New space',
  component: TemplatesScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Templates,
    route: routes.templates(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof TemplatesScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChooseTemplate: Story = {};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
