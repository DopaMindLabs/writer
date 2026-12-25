import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory, sampleMenu } from '@/test/inkStory';
import { InkChrome } from './InkChrome';

export default { title: 'Notebook/Paper pages/Header', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Desktop: StoryObj = {
  render: () => <InkStory>{(api, slot) => <InkChrome api={api} {...sampleMenu} toolSlot={slot} status="saved" />}</InkStory>,
};
