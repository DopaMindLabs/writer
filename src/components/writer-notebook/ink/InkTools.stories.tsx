import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkOverlay } from './InkOverlay';
import { InkTools } from './InkTools';

export default { title: 'Notebook/Paper pages/Writing tools', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Full: StoryObj = {
  render: () => <InkStory>{(api) => <InkTools api={api} />}</InkStory>,
};

export const Compact: StoryObj = {
  render: () => <InkStory overlay>{(api) => <InkOverlay api={api} pen={false} tablet={false} compact />}</InkStory>,
};

export const Tablet: StoryObj = {
  render: () => <InkStory>{(api) => <InkTools api={api} touch />}</InkStory>,
};
