import type { Meta, StoryObj } from '@storybook/react-vite';
import { InkStory } from '@/test/inkStory';
import { InkSelection } from './InkSelection';

export default { title: 'Notebook/Paper pages/Selection', parameters: { a11y: { test: 'error' } } } satisfies Meta;

export const Selected: StoryObj = {
  render: () => <InkStory overlay>{(api) => <InkSelection api={api} ids={api.getState().selection} />}</InkStory>,
};
