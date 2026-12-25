import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkStatus } from './InkStatus';

export default { title: 'Notebook/Paper pages/Save status', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Saved: StoryObj = {
  render: () => <InkStory>{(api) => <InkStatus api={api} status="saved" />}</InkStory>,
};

export const Saving: StoryObj = {
  render: () => <InkStory>{(api) => <InkStatus api={api} status="saving" />}</InkStory>,
};

export const ReadOnly: StoryObj = {
  render: () => <InkStory readOnly>{(api) => <InkStatus api={api} status="saved" />}</InkStory>,
};
