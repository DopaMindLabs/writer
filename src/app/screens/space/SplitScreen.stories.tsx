import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { SplitScreen } from './SplitScreen';

const split = routes.docSplit(HOLLOWMERE.spaceId, HOLLOWMERE.docId);
const withPane = (pane: string) => ({ route: `${split}?with=${pane}` });

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Split',
  component: SplitScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.DocSplit,
    route: `${split}?with=${HOLLOWMERE.secondDocId}`,
    seed: 'hollowmere',
  },
} satisfies Meta<typeof SplitScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoDocuments: Story = {};

export const WithBrainSpace: Story = { parameters: withPane('dump') };

export const WithCitations: Story = { parameters: withPane('citations') };

export const WithLibrary: Story = { parameters: withPane('library') };

export const WithPdf: Story = { parameters: withPane(`media:${HOLLOWMERE.mediaId}`) };

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
