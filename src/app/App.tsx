import type { SyncConfiguration } from 'writer-sync/core';
import { lazy, Suspense, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createBrowserRouter,
  createHashRouter,
  RouterProvider,
} from 'react-router-dom';
import { TooltipProvider } from '@dopamindlabs/writer-ui/tooltip';
import { BootErrorScreen } from '@/app/bootstrap/BootErrorScreen';
import { RootLayout } from '@/app/layouts/RootLayout';
import { TypographyMuted } from '@dopamindlabs/writer-ui/typography';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { A11yPreferenceProvider } from '@/app/providers/A11yPreferenceProvider';
import { SyncScheduler } from '@/core/sync/scheduling/SyncScheduler';
import { WriterSyncProvider } from '@/app/providers/WriterSyncProvider';
import { createWriterSyncCoordinator } from '@/core/sync/coordination/createWriterSyncCoordinator';
import { useAppBoot } from '@/app/bootstrap/useAppBoot';
import { ROUTE_PATHS, RouteName } from '@/app/routes/routes';
import { HomeScreen } from '@/app/screens/global/HomeScreen';
import { AboutScreen } from '@/app/screens/global/AboutScreen';
import { SettingsScreen } from '@/app/screens/global/SettingsScreen';
import { SpaceSettingsScreen } from '@/app/screens/space/SpaceSettingsScreen';
import { WriteScreen } from '@/app/screens/space/WriteScreen';
import { FocusScreen } from '@/app/screens/space/FocusScreen';
import { ReadScreen } from '@/app/screens/space/ReadScreen';
import { SplitScreen } from '@/app/screens/space/SplitScreen';
import { BrainSpaceScreen } from '@/app/screens/space/BrainSpaceScreen';
import { CitationsScreen } from '@/app/screens/space/CitationsScreen';
import { WriterNotebookScreen } from '@/app/screens/space/WriterNotebookScreen';
import { TemplatesScreen } from '@/app/screens/global/TemplatesScreen';
import { HelpScreen } from '@/app/screens/global/HelpScreen';
import { NotFoundScreen } from '@/app/screens/global/NotFoundScreen';
import { RouteErrorScreen } from '@/app/errors/RouteErrorScreen';

// Lazily loaded so the pdf.js engine chunk stays out of the entry bundle — the
// library and viewer are its only entry points and share the pdf engine chunk.
const MediaLibraryScreen = lazy(() =>
  import('@/app/screens/space/MediaLibraryScreen').then((m) => ({
    default: m.MediaLibraryScreen,
  })),
);

const MediaViewerScreen = lazy(() =>
  import('@/app/screens/space/MediaViewerScreen').then((m) => ({
    default: m.MediaViewerScreen,
  })),
);

const RouteSuspenseFallback = () => {
  const { t } = useTranslation('app');
  return (
    <div className="flex h-full items-center justify-center font-sans text-ink-3">
      <TypographyMuted>{t('booting')}</TypographyMuted>
    </div>
  );
};

const LazyRoute = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<RouteSuspenseFallback />}>{children}</Suspense>
);

const createAppRouter =
  import.meta.env.VITE_ROUTER === 'browser'
    ? createBrowserRouter
    : createHashRouter;

const router = createAppRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorScreen />,
    children: [
      { path: ROUTE_PATHS[RouteName.Home], element: <HomeScreen /> },
      { path: ROUTE_PATHS[RouteName.About], element: <AboutScreen /> },
      { path: ROUTE_PATHS[RouteName.Settings], element: <SettingsScreen /> },
      { path: ROUTE_PATHS[RouteName.Templates], element: <TemplatesScreen /> },
      { path: ROUTE_PATHS[RouteName.Help], element: <HelpScreen /> },
      { path: ROUTE_PATHS[RouteName.HelpArticle], element: <HelpScreen /> },
      { path: ROUTE_PATHS[RouteName.SpaceWrite], element: <WriteScreen /> },
      {
        path: ROUTE_PATHS[RouteName.SpaceSettings],
        element: <SpaceSettingsScreen />,
      },
      { path: ROUTE_PATHS[RouteName.DocWrite], element: <WriteScreen /> },
      { path: ROUTE_PATHS[RouteName.DocFocus], element: <FocusScreen /> },
      { path: ROUTE_PATHS[RouteName.DocRead], element: <ReadScreen /> },
      { path: ROUTE_PATHS[RouteName.DocSplit], element: <SplitScreen /> },
      { path: ROUTE_PATHS[RouteName.BrainSpace], element: <BrainSpaceScreen /> },
      {
        path: ROUTE_PATHS[RouteName.MediaLibrary],
        element: (
          <LazyRoute>
            <MediaLibraryScreen />
          </LazyRoute>
        ),
      },
      {
        path: ROUTE_PATHS[RouteName.MediaView],
        element: (
          <LazyRoute>
            <MediaViewerScreen />
          </LazyRoute>
        ),
      },
      { path: ROUTE_PATHS[RouteName.Citations], element: <CitationsScreen /> },
      { path: ROUTE_PATHS[RouteName.WriterNotebook], element: <WriterNotebookScreen /> },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
]);

interface AppProps {
  syncConfiguration?: SyncConfiguration;
  registerPwa?: () => void;
}

export const App = ({ syncConfiguration, registerPwa }: AppProps) => {
  const { t } = useTranslation('app');
  // One coordinator for the whole app: boot starts its providers, and the tree
  // reads capabilities from the same set.
  const coordinator = useMemo(
    () => createWriterSyncCoordinator(syncConfiguration),
    [syncConfiguration],
  );
  const { ready, error, resetLocalData } = useAppBoot(coordinator, registerPwa);

  if (error) {
    return (
      <ThemeProvider>
        <BootErrorScreen error={error} onReset={resetLocalData} />
      </ThemeProvider>
    );
  }

  if (!ready) {
    return (
      <ThemeProvider>
        <div className="flex h-full items-center justify-center font-sans text-ink-3">
          <TypographyMuted>{t('booting')}</TypographyMuted>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <A11yPreferenceProvider>
        <WriterSyncProvider coordinator={coordinator}>
          <TooltipProvider delayDuration={300}>
            <SyncScheduler />
            <RouterProvider router={router} />
          </TooltipProvider>
        </WriterSyncProvider>
      </A11yPreferenceProvider>
    </ThemeProvider>
  );
};
