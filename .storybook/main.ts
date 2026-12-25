import { writerUiResolve } from '#writer-ui-config';
import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  staticDirs: [
    { from: '../docs/designs/writer-app/icons', to: '/app-icons' },
  ],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      resolve: {
        ...writerUiResolve,
        alias: [
          ...writerUiResolve.alias,
          { find: '@', replacement: fileURLToPath(new URL('../src', import.meta.url)) },
        ],
      },
    }),
};

export default config;
