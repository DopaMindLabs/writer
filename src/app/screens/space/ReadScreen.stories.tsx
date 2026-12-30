import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { ReadScreen } from './ReadScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Read',
  component: ReadScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.DocRead,
    route: routes.docRead(HOLLOWMERE.spaceId, HOLLOWMERE.docId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof ReadScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
