import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { createSyncCoordinator } from 'writer-sync/core';
import { RootLayout } from '@/app/layouts/RootLayout';
import { WriterSyncProvider } from '@/app/providers/WriterSyncProvider';
import { ROUTE_PATHS, RouteName } from '@/app/routes/routes';
import { AboutScreen } from '@/app/screens/global/About';
import { HelpScreen } from '@/app/screens/global/Help';
import { HomeScreen } from '@/app/screens/global/Home';
import { NotFoundScreen } from '@/app/screens/global/NotFound';
import { SettingsScreen } from '@/app/screens/global/Settings';
import { TemplatesScreen } from '@/app/screens/global/Templates';
import { BrainSpaceScreen } from '@/app/screens/space/BrainSpace';
import { CitationsScreen } from '@/app/screens/space/Citations';
import { FocusScreen } from '@/app/screens/space/Focus';
import { MediaLibraryScreen } from '@/app/screens/space/MediaLibrary';
import { MediaViewerScreen } from '@/app/screens/space/MediaViewer';
import { ReadScreen } from '@/app/screens/space/Read';
import { SpaceSettingsScreen } from '@/app/screens/space/SpaceSettings';
import { SplitScreen } from '@/app/screens/space/Split';
import { WriteScreen } from '@/app/screens/space/Write';
import { WriterNotebookScreen } from '@/app/screens/space/WriterNotebook';

const screens: Record<RouteName, ReactNode> = {
  [RouteName.Home]: <HomeScreen />,
  [RouteName.About]: <AboutScreen />,
  [RouteName.Settings]: <SettingsScreen />,
  [RouteName.Templates]: <TemplatesScreen />,
  [RouteName.Help]: <HelpScreen />,
  [RouteName.HelpArticle]: <HelpScreen />,
  [RouteName.SpaceWrite]: <WriteScreen />,
  [RouteName.SpaceSettings]: <SpaceSettingsScreen />,
  [RouteName.DocWrite]: <WriteScreen />,
  [RouteName.DocFocus]: <FocusScreen />,
  [RouteName.DocRead]: <ReadScreen />,
  [RouteName.DocSplit]: <SplitScreen />,
  [RouteName.BrainSpace]: <BrainSpaceScreen />,
  [RouteName.MediaLibrary]: <MediaLibraryScreen />,
  [RouteName.MediaView]: <MediaViewerScreen />,
  [RouteName.Citations]: <CitationsScreen />,
  [RouteName.WriterNotebook]: <WriterNotebookScreen />,
};

const coordinator = createSyncCoordinator({ providers: [] });

/** Puts a screen story at its real address, with the app's other screens behind its links. */
export const AppRoutes = ({ name, story }: { name: RouteName | null; story: ReactNode }) => (
  <WriterSyncProvider coordinator={coordinator}>
    <Routes>
      <Route element={<RootLayout />}>
        {Object.values(RouteName).map((route) => (
          <Route
            key={route}
            path={ROUTE_PATHS[route]}
            element={route === name ? story : screens[route]}
          />
        ))}
        <Route path="*" element={name === null ? story : <NotFoundScreen />} />
      </Route>
    </Routes>
  </WriterSyncProvider>
);
