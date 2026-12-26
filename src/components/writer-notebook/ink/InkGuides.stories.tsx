import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkGuides } from './InkGuides';

export default { title: 'Notebook/Paper pages/Guides', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Desktop: StoryObj = {
  render: () => <InkStory>{(api) => <InkGuides api={api} />}</InkStory>,
};

export const Tablet: StoryObj = {
  render: () => <InkStory>{(api) => <InkGuides api={api} touch />}</InkStory>,
};
