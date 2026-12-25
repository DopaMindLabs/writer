import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkZoom } from './InkZoom';

export default { title: 'Notebook/Paper pages/Zoom', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Interactive: StoryObj = {
  render: () => <InkStory overlay>{(api) => <InkZoom api={api} />}</InkStory>,
};
