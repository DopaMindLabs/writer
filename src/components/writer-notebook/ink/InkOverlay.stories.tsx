import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkOverlay } from './InkOverlay';

export default { title: 'Notebook/Paper pages/Overlay', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const PenDown: StoryObj = {
  render: () => <InkStory overlay>{(api) => <InkOverlay api={api} pen tablet />}</InkStory>,
};
