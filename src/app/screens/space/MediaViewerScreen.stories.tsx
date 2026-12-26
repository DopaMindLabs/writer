import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { MediaViewerScreen } from './MediaViewerScreen';

const panels = (panel: 'highlights' | 'info' | null, thumbs = false) => ({
  ui: { pdfReaderPrefs: { [HOLLOWMERE.mediaId]: { railHidden: false, panel, thumbs } } },
});

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/PDF reader',
  component: MediaViewerScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.MediaView,
    route: routes.mediaView(HOLLOWMERE.spaceId, HOLLOWMERE.mediaId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof MediaViewerScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Page: Story = {};

export const HighlightsAndThumbnails: Story = { parameters: panels('highlights', true) };

export const Info: Story = { parameters: panels('info') };

export const Focus: Story = {
  parameters: {
    route: `${routes.mediaView(HOLLOWMERE.spaceId, HOLLOWMERE.mediaId)}?focus=1`,
  },
};

export const SourceRemoved: Story = {
  parameters: { route: routes.mediaView(HOLLOWMERE.spaceId, 'removed') },
};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };
