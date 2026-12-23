import type { Meta, StoryObj } from '@storybook/react-vite';
import { ZoteroTab } from './ZoteroTab';
const meta = { component: ZoteroTab, title: 'Settings/Zotero' } satisfies Meta<typeof ZoteroTab>;
export default meta;
export const Disconnected: StoryObj<typeof meta> = {};
