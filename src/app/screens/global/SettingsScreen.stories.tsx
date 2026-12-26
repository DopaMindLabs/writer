import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { SettingsScreen } from './SettingsScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Settings',
  component: SettingsScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.Settings,
    route: routes.settings(),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof SettingsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Preferences: Story = { parameters: { route: routes.settings('general') } };

export const Typography: Story = { parameters: { route: routes.settings('typography') } };

export const Editor: Story = { parameters: { route: routes.settings('editor') } };

export const DocInspector: Story = { parameters: { route: routes.settings('docInspector') } };

export const Accessibility: Story = { parameters: { route: routes.settings('accessibility') } };

export const Shortcuts: Story = { parameters: { route: routes.settings('shortcuts') } };

export const Writing: Story = { parameters: { route: routes.settings('palettes') } };

export const Data: Story = { parameters: { route: routes.settings('backups') } };

export const Profile: Story = { parameters: { route: routes.settings('profile') } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
