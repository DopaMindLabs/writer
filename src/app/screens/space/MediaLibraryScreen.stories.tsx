import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { MediaLibraryScreen } from './MediaLibraryScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Library',
  component: MediaLibraryScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.MediaLibrary,
    route: routes.mediaLibrary(HOLLOWMERE.spaceId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof MediaLibraryScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithPdfs: Story = {};

export const Empty: Story = { parameters: { seed: 'hollowmereEmpty' } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
