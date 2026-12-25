import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useUI } from '@/core/state/ui';
import type { Doc } from '@/core/database/schema';
import { sampleDoc, serializedBody } from '@/shared/testing/fixtures/fixtures';
import { VersionHistoryModal } from './VersionHistoryModal';

const doc: Doc = {
  ...sampleDoc,
  name: 'The bell-keeper',
  body: serializedBody('The bell rang twice across the quiet valley.'),
  meta: { wordCount: 8 },
};

const OpenModal = () => {
  const setOpen = useUI((s) => s.setVersionModalOpen);
  useEffect(() => {
    setOpen(true);
    return () => { setOpen(false); };
  }, [setOpen]);
  return <VersionHistoryModal doc={doc} />;
};

const meta = {
  tags: ['!autodocs'],
  title: 'Navigation/VersionHistoryModal',
  component: VersionHistoryModal,
  parameters: { layout: 'fullscreen', seed: 'docWithRevisions' },
  args: { doc },
} satisfies Meta<typeof VersionHistoryModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  render: () => <OpenModal />,
};
