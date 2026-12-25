import type { Meta, StoryObj } from '@storybook/react-vite';
import { Route, Routes } from 'react-router-dom';
import { createSyncCoordinator } from 'writer-sync/core';
import { WriterSyncProvider } from '@/lib/writerSyncIntegration/WriterSyncProvider';
import { SettingsScreen } from '@/app/screens/global/Settings';
import { RootLayout } from './RootLayout';

const child = (
  <main id="main-content" className="p-8 font-sans text-ink">
    Route content renders inside the layout outlet.
  </main>
);

const meta = {
  title: 'Chrome/RootLayout',
  component: RootLayout,
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
  render: () => (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={child} />
      </Route>
    </Routes>
  ),
} satisfies Meta<typeof RootLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LocalSettings: Story = {
  render: () => (
    <WriterSyncProvider coordinator={createSyncCoordinator({ providers: [] })}>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<SettingsScreen />} />
        </Route>
      </Routes>
    </WriterSyncProvider>
  ),
};
