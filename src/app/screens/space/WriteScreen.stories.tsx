import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent, within } from 'storybook/test';
import { RouteName, routes } from '@/app/routes/routes';
import { HOLLOWMERE } from '@/shared/testing/fixtures/hollowmere';
import { WriteScreen } from './WriteScreen';

const meta = {
  tags: ['!autodocs'],
  title: 'Screens/Write',
  component: WriteScreen,
  parameters: {
    layout: 'fullscreen',
    screen: RouteName.DocWrite,
    route: routes.docWrite(HOLLOWMERE.spaceId, HOLLOWMERE.docId),
    seed: 'hollowmere',
  },
} satisfies Meta<typeof WriteScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InspectorIcons: Story = { parameters: { ui: { inspectorMode: 'icons' } } };

export const Outline: Story = {
  parameters: { ui: { inspectorMode: 'expanded', inspectorSection: 'outline' } },
};

export const Info: Story = {
  parameters: { ui: { inspectorMode: 'expanded', inspectorSection: 'info' } },
};

export const History: Story = {
  parameters: { ui: { inspectorMode: 'expanded', inspectorSection: 'history' } },
};

export const Actions: Story = {
  parameters: { ui: { inspectorMode: 'expanded', inspectorSection: 'actions' } },
};

export const CitationsPanel: Story = { parameters: { ui: { citationsDrawerOpen: true } } };

export const VersionHistory: Story = {
  parameters: {
    ui: {
      versionModalOpen: true,
      compareRevisionIds: { base: 'rev-2', compare: 'rev-3' },
    },
  },
};

export const SaveVersion: Story = { parameters: { ui: { saveVersionOpen: true } } };

export const QuickSettings: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'LIpsum Writer' }));
    await screen.findByText('Quick settings');
  },
};

export const SpaceMenu: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Open space menu' }));
    await screen.findByRole('dialog');
  },
};

export const DocumentMenu: Story = {
  play: async ({ canvas }) => {
    const documents = within(await canvas.findByRole('navigation', { name: 'Documents' }));
    await userEvent.click(
      await documents.findByRole('button', { name: 'Options for The bell-keeper' }),
    );
    await screen.findByRole('menu');
  },
};

export const SectionMenu: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Options for Manuscript section' }),
    );
    await screen.findByRole('menu');
  },
};

export const DeleteDocument: Story = {
  play: async ({ canvas }) => {
    const documents = within(await canvas.findByRole('navigation', { name: 'Documents' }));
    await userEvent.click(
      await documents.findByRole('button', { name: 'Options for The bell-keeper' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    await screen.findByRole('dialog', { name: 'Delete document' });
  },
};

export const HelpAndShortcuts: Story = {
  play: async ({ canvas }) => {
    await canvas.findByRole('navigation', { name: 'Documents' });
    await userEvent.keyboard('{Control>}k{/Control}');
    await screen.findByTestId('help-palette');
  },
};

export const EmptySpace: Story = {
  parameters: {
    screen: RouteName.SpaceWrite,
    route: routes.spaceWrite(HOLLOWMERE.spaceId),
    seed: 'hollowmereEmpty',
  },
};

export const Phone: Story = { globals: { viewport: { value: 'mobile2' } } };

export const PhoneNavigation: Story = {
  globals: { viewport: { value: 'mobile2' } },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Open navigation' }));
    await screen.findByRole('dialog', { name: 'Navigation' });
  },
};

export const PhoneMore: Story = {
  parameters: { ui: { mobileMoreOpen: true } },
  globals: { viewport: { value: 'mobile2' } },
};
