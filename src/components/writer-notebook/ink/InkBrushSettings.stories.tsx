import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Brush } from '@dopamindlabs/writer-paper';
import { InkStory } from '@/test/inkStory';
import { InkBrushSettings } from './InkBrushSettings';

export default { title: 'Notebook/Paper pages/Tool settings', parameters: { a11y: { test: 'error' } } } satisfies Meta;

const settings = (brush: Brush): StoryObj => ({
  render: () => (
    <InkStory brush={brush}>{(api) => {
      const { tool } = api.getState();
      if (tool !== 'pen' && tool !== 'pencil' && tool !== 'highlighter') return null;
      return (
        <div className="w-[min(400px,85vw)] border border-rule bg-paper p-4">
          <InkBrushSettings api={api} brush={tool} />
        </div>
      );
    }}</InkStory>
  ),
});

export const Pen = settings('pen');
export const Pencil = settings('pencil');
export const Highlighter = settings('highlighter');
