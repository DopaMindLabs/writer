import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useUI } from '@/store/ui';
import { MobileDocMenu } from './MobileDocMenu';

const OpenMenu = ({ docId }: { docId: string | null }) => {
  const setOpen = useUI((s) => s.setMobileDocMenuOpen);
  useEffect(() => {
    setOpen(true);
    return () => { setOpen(false); };
  }, [setOpen]);
  return <MobileDocMenu docId={docId} />;
};

const meta = {
  tags: ['!autodocs'],
  title: 'Navigation/MobileDocMenu',
  component: MobileDocMenu,
  parameters: { layout: 'fullscreen', seed: 'basicSpace', viewport: { defaultViewport: 'mobile1' } },
  args: { docId: 'd1' },
} satisfies Meta<typeof MobileDocMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = { render: () => <OpenMenu docId="d1" /> };
