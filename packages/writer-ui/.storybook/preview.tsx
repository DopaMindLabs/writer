import type { Decorator, Preview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { TooltipProvider } from '../src/tooltip';
import '@fontsource/geist/400.css';
import '@fontsource/geist/500.css';
import '@fontsource/geist/600.css';
import '@fontsource/geist-mono/400.css';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/400-italic.css';
import '../styles/index.css';
import './preview.css';

const themes = ['light', 'dark', 'hc-light', 'hc-dark'];

const WithTheme: Decorator = (Story, { globals }) => {
  const theme = themes.find((value) => value === globals.theme) ?? 'light';
  // Portalled dialogs and menus inherit from the document, outside the story root.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <MemoryRouter>
      <TooltipProvider delayDuration={0}>
        <Story />
      </TooltipProvider>
    </MemoryRouter>
  );
};

const preview: Preview = {
  tags: ['autodocs'],
  initialGlobals: { theme: 'light' },
  globalTypes: {
    theme: {
      description: 'Writer UI theme',
      toolbar: { title: 'Theme', icon: 'paintbrush', items: themes, dynamicTitle: true },
    },
  },
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    backgrounds: { disable: true },
  },
  decorators: [WithTheme],
};

export default preview;
