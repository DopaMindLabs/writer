import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent } from 'storybook/test';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { SpaceSettingsScreen } from './SpaceSettingsScreen';

const tab = (id: string) => ({ route: `${routes.spaceSettings(HOLLOWMERE.spaceId)}?tab=${id}` });

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Space settings',
  component: SpaceSettingsScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.SpaceSettings,
    route: routes.spaceSettings(HOLLOWMERE.spaceId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof SpaceSettingsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const General: Story = {};

export const DocInspector: Story = { parameters: tab('docInspector') };

export const Template: Story = { parameters: tab('template') };

export const SharingAndMembers: Story = { parameters: tab('sharing') };

export const BackupsAndHistory: Story = { parameters: tab('backups') };

export const DangerZone: Story = { parameters: tab('danger') };

export const DeleteSpace: Story = {
  parameters: tab('danger'),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByTestId('space-settings-danger-delete-trigger'));
    await screen.findByRole('dialog');
  },
};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
