import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { BrainSpaceScreen } from './BrainSpaceScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Brain space',
  component: BrainSpaceScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.BrainSpace,
    route: routes.brainSpace(HOLLOWMERE.spaceId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof BrainSpaceScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Notes: Story = {};

export const NoteOpen: Story = { parameters: { ui: { detailNoteId: HOLLOWMERE.noteId } } };

export const Empty: Story = { parameters: { seed: 'hollowmereEmpty' } };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
