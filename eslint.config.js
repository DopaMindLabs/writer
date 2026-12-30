import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import { featureImports } from './scripts/featureImports.mjs';

// The legacy onboarding style exception does not exempt it from import checks.
const legacyTours = ['src/features/onboarding/**'];

// Vitest accepts a module name or import(...) as the first argument.
const writerUiPath = String.raw`/^@dopamindlabs\/writer-ui(\/|$)/`;
const writerUiTargets = ['arguments.0', 'arguments.0.source'].flatMap((source) => [
  `[${source}.value=${writerUiPath}]`,
  `[${source}.quasis.0.value.cooked=${writerUiPath}]`,
]).join(', ');

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'desktop/dist/**',
      'desktop/gen/**',
      'desktop/target/**',
      'coverage/**',
      'e2e-coverage/**',
      'playwright-report/**',
      'storybook-static/**',
      'node_modules/**',
      '.husky/**',
      'assets/**',
      '*.config.{ts,js,cjs,mjs}',
      // Playwright preview global setup/teardown: loaded by Playwright's own
      // transpiler, outside the app tsconfig projects (like the configs above).
      'playwright.preview.setup.ts',
      'playwright.preview.teardown.ts',
      'eslint.config.js',
    ],
  },

  {
    ignores: legacyTours,
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ],
  },

  {
    files: ['**/*.{ts,tsx}'],
    ignores: legacyTours,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', 'ts-ignore': true, 'ts-nocheck': true },
      ],
      'prefer-const': 'error',
      'no-var': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],

      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',

      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      eqeqeq: ['error', 'always'],
      'react-hooks/exhaustive-deps': 'error',

      '@typescript-eslint/no-confusing-void-expression': 'error',
      '@typescript-eslint/no-empty-function': 'error',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/no-deprecated': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/restrict-template-expressions': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/array-type': 'error',
      '@typescript-eslint/non-nullable-type-assertion-style': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/prefer-promise-reject-errors': 'error',
      '@typescript-eslint/no-base-to-string': 'error',
      '@typescript-eslint/consistent-type-definitions': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-invalid-void-type': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/prefer-regexp-exec': 'error',
      '@typescript-eslint/no-unsafe-enum-comparison': 'error',
      '@typescript-eslint/no-unnecessary-type-conversion': 'error',
      'no-useless-escape': 'error',

      complexity: ['error', 12],
      'max-lines-per-function': [
        'error',
        { max: 60, skipBlankLines: true, skipComments: true, IIFEs: true },
      ],
      'max-params': ['error', 4],
      'max-depth': ['error', 4],
    },
  },

  {
    files: ['src/editor/**/*.{ts,tsx}'],
    ignores: ['src/editor/theme/editorTypography.ts'],
    rules: {
      'max-lines-per-function': 'off',
      complexity: 'off',
      'max-depth': 'off',
    },
  },

  {
    files: [
      'src/**/*.test.{ts,tsx}',
      'src/**/*.stories.{ts,tsx}',
      'src/shared/testing/**',
      'packages/*/src/**/*.test.{ts,tsx}',
      'packages/*/src/**/*.stories.{ts,tsx}',
      'packages/*/test/**/*.{ts,tsx}',
      'e2e/**/*.ts',
      '.storybook/**/*.{ts,tsx}',
    ],
    rules: {
      'max-lines-per-function': 'off',
      complexity: 'off',
      'func-style': 'off',
      'no-restricted-syntax': [
        'error',
        {
          selector: `CallExpression[callee.property.name=/^(mock|doMock|importMock)$/]:matches(${writerUiTargets})`,
          message: 'Use the installed Writer UI package. Simulate browser inputs or user actions instead.',
        },
      ],
      eqeqeq: 'off',
      'max-params': 'off',
      'react-refresh/only-export-components': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/await-thenable': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/require-await': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/prefer-promise-reject-errors': 'off',
      '@typescript-eslint/no-base-to-string': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unnecessary-type-conversion': 'off',
    },
  },

  {
    files: ['**/*.{js,cjs,mjs}'],
    languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
    extends: [tseslint.configs.disableTypeChecked],
  },

  {
    files: ['scripts/**/*.{js,cjs,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },

  {
    files: ['e2e/**/*.ts', '.storybook/**/*.{ts,tsx}'],
    extends: [tseslint.configs.disableTypeChecked],
  },

  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx', '**/*.spec.tsx', '**/*.stories.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement[name.name=/^(button|input|label|select|option|textarea|dialog|fieldset|a)$/]',
          message: 'Import the corresponding control from @dopamindlabs/writer-ui.',
        },
      ],
    },
  },

  {
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
    plugins: { writer: { rules: { 'feature-imports': featureImports } } },
    rules: {
      'writer/feature-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@dnd-kit/*',
                '@radix-ui/*',
                'lucide-react',
                'lucide-react/*',
                '@dopamindlabs/writer-ui/icons',
                'class-variance-authority',
                'clsx',
                'tailwind-merge',
              ],
              message: 'Use the shared components and helpers exported by @dopamindlabs/writer-ui.',
            },
            {
              regex: '^\\.\\./',
              message:
                'Use the "@/" path alias instead of a relative parent import (e.g. "@/shared/testing/test-utils").',
            },
          ],
        },
      ],
    },
  },
);
