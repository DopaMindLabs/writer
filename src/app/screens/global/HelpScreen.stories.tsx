import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HelpScreen } from './HelpScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Help',
  component: HelpScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Help,
    route: routes.help(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof HelpScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Landing: Story = {};

export const Article: Story = {
  parameters: {
    screen: RouteName.HelpArticle,
    route: routes.helpArticle('getting-started'),
  },
};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
