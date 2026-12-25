import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';
import tailwind from '@tailwindcss/postcss';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  viteFinal: (base) => mergeConfig(base, {
    css: { postcss: { plugins: [tailwind()] } },
  }),
};

export default config;
