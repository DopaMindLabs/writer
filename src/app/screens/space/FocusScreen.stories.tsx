import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { FocusScreen } from './FocusScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Focus',
  component: FocusScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.DocFocus,
    route: routes.docFocus(HOLLOWMERE.spaceId, HOLLOWMERE.docId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof FocusScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
