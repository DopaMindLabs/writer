import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { NoteKind, NoteState, type Note } from '@/core/database/schema';
import { asOperationId, asPrincipalId } from 'writer-sync/core';
import { BrainSpaceNote } from './BrainSpaceNote';

const FIXED_TIME = 1704067200000;

const entityMetadata = {
  accessScopeId: 's1',
  createdBy: asPrincipalId('me'),
  updatedBy: asPrincipalId('me'),
  mutationId: asOperationId('op-1'),
  logicalUpdatedAt: { millis: 0, counter: 0 },
};

const baseNote: Note = {
  ...entityMetadata,
  id: 'n1',
  spaceId: 's1',
  l: 24,
  t: 24,
  w: 184,
  h: 80,
  kind: NoteKind.Note,
  state: NoteState.User,
  body: 'A passing thought worth keeping.',
  createdAt: FIXED_TIME,
};

const meta = {
  title: 'Surfaces/BrainSpaceNote',
  component: BrainSpaceNote,
  decorators: [
    (Story) => (
      <div className="relative h-64 w-[420px] border border-rule bg-paper">
        <Story />
      </div>
    ),
  ],
  args: {
    note: baseNote,
    spaceId: 's1',
    selected: false,
    pending: false,
    attachments: [],
    onPick: fn(),
  },
} satisfies Meta<typeof BrainSpaceNote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const DetachedPdf: Story = {
  args: { note: { ...baseNote, kind: NoteKind.Pdf } },
};

export const Titled: Story = {
  args: {
    note: { ...baseNote, title: 'Opening image' },
  },
};

export const Selected: Story = {
  args: {
    note: { ...baseNote, title: 'Opening image' },
    selected: true,
  },
};

export const PendingConnection: Story = {
  args: {
    note: { ...baseNote, title: 'Connect me' },
    pending: true,
  },
};

export const SeedPrompt: Story = {
  args: {
    note: {
      ...baseNote,
      state: NoteState.SeedPrompt,
      kind: NoteKind.Question,
      body: 'What does the protagonist want?',
    },
  },
};

export const Empty: Story = {
  args: {
    note: { ...baseNote, body: '' },
  },
};

export const ImageCard: Story = {
  args: {
    note: {
      ...baseNote,
      id: 'image-note',
      kind: NoteKind.Image,
      title: 'A picture',
      body: '',
      w: 240,
      h: 200,
    },
  },
};

const drawing =
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><path d="M140 180V70l20-40 20 40v110M120 180h80M150 100h20" fill="none" stroke="black" stroke-width="3"/></svg>';

export const WithPicture: Story = {
  args: {
    note: { ...baseNote, w: 220, h: 180, kind: NoteKind.Image, title: 'The bell tower' },
    attachments: [
      {
        ...entityMetadata,
        id: 'att1',
        noteId: 'n1',
        spaceId: 's1',
        name: 'bell-tower.svg',
        mime: 'image/svg+xml',
        size: drawing.length,
        blob: new Blob([drawing], { type: 'image/svg+xml' }),
        createdAt: FIXED_TIME,
      },
    ],
  },
};
