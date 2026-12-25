import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { featureImports } from './featureImports.mjs';

const check = (code, filename = 'src/features/writing/index.ts') => {
  const linter = new Linter();
  const messages = linter.verify(code, {
    files: ['src/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { writer: { rules: { 'feature-imports': featureImports } } },
    rules: { 'writer/feature-imports': 'error' },
  }, { filename });
  return messages.map(({ ruleId }) => ruleId);
};

test('a feature can use its own internals and the public API of another feature', () => {
  assert.deepEqual(check(`
    import { WriteSurface } from './components/WriteSurface';
    export { useNotes } from '@/features/brain-space';
    import type { Template } from '@/features/templates/data';
    const load = () => import('@/features/split-view');
  `), []);
});

test('imports, re-exports and lazy imports cannot reach into a different feature', () => {
  for (const code of [
    "import { useNotes } from '@/features/brain-space/hooks/useNotes';",
    "import { useNotes } from '../brain-space/hooks/useNotes';",
    "export * from '@/features/help/content';",
    "export { DocRowMenu } from '@/features/documents/components/DocRowMenu';",
    "type T = import('@/features/templates/data/types').Template;",
    "const load = () => import('@/features/split-view/components/SplitMediaPane');",
    "const load = () => import(`@/features/help/registry`);",
  ]) {
    assert.deepEqual(check(code), ['writer/feature-imports'], code);
  }
});

test('only test support in shared can consume a public feature API', () => {
  const code = "import { EMPTY_LEXICAL_JSON } from '@/features/documents/body';";
  assert.deepEqual(check(code, 'src/shared/components/Banner.ts'), ['writer/feature-imports']);
  assert.deepEqual(check(code, 'src/shared/testing/fixtures.ts'), []);
  assert.deepEqual(check("import { x } from '@/features/help/content';", 'src/shared/testing/fixtures.ts'), [
    'writer/feature-imports',
  ]);
});
