import { useLayoutEffect, type ReactNode } from 'react';
import type { Preview, Decorator, Loader } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { sb } from 'storybook/test';
import { TooltipProvider } from '@dopamindlabs/writer-ui';
import { db } from '@/core/database/db';
import { useA11y } from '@/core/state/useA11y';
import { useUI, type Theme } from '@/core/state/ui';
import { TOURS_STORAGE_KEY } from '@/features/onboarding';
import { A11yPreferenceProvider } from '@/app/providers/A11yPreferenceProvider';
import type { RouteName } from '@/app/routes/routes';
import {
  seedBasicSpace,
  seedMultipleSpaces,
  seedBrainSpaceCanvas,
  seedDocWithRevisions,
} from '@/shared/testing/fixtures/fixtures';
import { seedHollowmere, seedHollowmereEmpty } from '@/shared/testing/fixtures/hollowmere';
import '@/app/i18n';
import '@/app/fonts';
import '@/app/styles/index.css';
import '@/app/styles/tour.scss';
import { AppRoutes } from './AppRoutes';

// The cloud device table exists only in a cloud build, so stories supply its rows.
sb.mock('../src/features/settings/tabs/cloud/useDeviceList.ts', { spy: true });

// Guided tours start by themselves on a first visit and would cover the screen.
localStorage.setItem(
  TOURS_STORAGE_KEY,
  JSON.stringify({ version: 1, completed: [], autoOptOut: true }),
);

const themes = ['light', 'dark', 'hc-light', 'hc-dark'] as const satisfies readonly Theme[];

/** Stories that supply their own router must opt out to avoid nesting routers. */
const withRouter: Decorator = (Story, context) => {
  if (context.parameters.ownRouter === true) return <Story />;
  const route = typeof context.parameters.route === 'string' ? context.parameters.route : '/';
  return (
    <MemoryRouter initialEntries={[route]}>
      <Story />
    </MemoryRouter>
  );
};

const withAppRoutes: Decorator = (Story, context) => {
  const screen = context.parameters.screen as RouteName | null | undefined;
  return screen === undefined ? <Story /> : <AppRoutes name={screen} story={<Story />} />;
};

/**
 * Menus, dialogs and tooltips render outside the story, so the theme goes on the page
 * itself. A docs page holds many stories in Storybook's own frame, so only the story
 * is themed there.
 */
const ThemeFrame = ({
  theme: chosen,
  inDocs,
  fullscreen,
  children,
}: {
  theme: Theme;
  inDocs: boolean;
  fullscreen: boolean;
  children: ReactNode;
}) => {
  const theme = useUI((state) => state.theme);
  const setTheme = useUI((state) => state.setTheme);
  useLayoutEffect(() => {
    setTheme(chosen);
  }, [chosen, setTheme]);
  useLayoutEffect(() => {
    if (!inDocs) document.documentElement.setAttribute('data-theme', theme);
  }, [inDocs, theme]);
  const frame = fullscreen && !inDocs ? 'h-screen w-full' : 'p-6';
  return (
    <div data-theme={theme} className={`bg-paper text-ink ${frame}`}>
      {children}
    </div>
  );
};

const withTheme: Decorator = (Story, context) => (
  <ThemeFrame
    theme={(context.globals.theme as Theme | undefined) ?? 'light'}
    inDocs={context.viewMode === 'docs'}
    fullscreen={context.parameters.layout === 'fullscreen'}
  >
    <Story />
  </ThemeFrame>
);

const withA11yPreferences: Decorator = (Story) => (
  <A11yPreferenceProvider>
    <Story />
  </A11yPreferenceProvider>
);

const withTooltip: Decorator = (Story) => (
  <TooltipProvider delayDuration={0}>
    <Story />
  </TooltipProvider>
);

const seeders = {
  basicSpace: seedBasicSpace,
  multipleSpaces: seedMultipleSpaces,
  brainSpace: seedBrainSpaceCanvas,
  docWithRevisions: seedDocWithRevisions,
  blank: () => Promise.resolve(),
  hollowmere: seedHollowmere,
  hollowmereEmpty: seedHollowmereEmpty,
} satisfies Record<string, () => Promise<void>>;

export type SeedKey = keyof typeof seeders;

const seedLoader: Loader = async (context) => {
  const seed = context.parameters.seed as SeedKey | undefined;
  if (!seed) return {};
  await Promise.all(db.tables.map((table) => table.clear()));
  await seeders[seed]();
  return { seed };
};

type UIValues = Partial<ReturnType<typeof useUI.getState>>;

/** The stores outlive a story, so each story starts from these values instead of the last one's. */
const freshUI: UIValues = {
  ...useUI.getInitialState(),
  currentSpaceId: null,
  floatingToolbarEnabled: false,
  splitDividerPct: 50,
  inspectorMode: 'none',
  inspectorSection: 'outline',
  readingWidth: 'm',
  diffMode: 'side-by-side',
  pdfReaderPrefs: {},
};

const storeLoader: Loader = (context) => {
  const theme = (context.globals.theme as Theme | undefined) ?? 'light';
  useUI.setState({ ...freshUI, ...(context.parameters.ui as UIValues | undefined), theme });
  useA11y.getState().reset();
  return {};
};

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    backgrounds: {
      options: {
        paper: { name: 'paper', value: '#ffffff' },
        paper2: { name: 'paper-2', value: '#fafafa' },
        ink: { name: 'ink', value: '#111111' },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  globalTypes: {
    theme: {
      description: 'Theme variant',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: themes.map((id) => ({ value: id, title: id })),
        dynamicTitle: true,
      },
    },
  },
  decorators: [withAppRoutes, withTheme, withRouter, withTooltip, withA11yPreferences],
  loaders: [seedLoader, storeLoader],
};

export default preview;
