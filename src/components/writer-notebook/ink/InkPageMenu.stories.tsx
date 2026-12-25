import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory, sampleMenu } from '@/test/inkStory';
import { InkPageMenu } from './InkPageMenu';

export default { title: 'Notebook/Paper pages/Page menu', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Editable: StoryObj = {
  render: () => <InkStory>{(api) => <InkPageMenu api={api} {...sampleMenu} />}</InkStory>,
};

export const ReadOnly: StoryObj = {
  render: () => <InkStory readOnly>{(api) => <InkPageMenu api={api} {...sampleMenu} />}</InkStory>,
};
