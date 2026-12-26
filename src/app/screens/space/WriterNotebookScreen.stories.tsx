import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { WriterNotebookScreen } from './WriterNotebookScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Notebook',
  component: WriterNotebookScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.WriterNotebook,
    route: routes.writerNotebook(HOLLOWMERE.spaceId, HOLLOWMERE.notebookId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof WriterNotebookScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
