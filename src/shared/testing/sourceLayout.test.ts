import { globSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const roots = new Set(['app', 'features', 'editor', 'core', 'shared']);
// Remove each entry once its last feature or service has moved.
const pending = new Set([
  'components', 'data', 'db', 'hooks', 'lib', 'pdf-annotator', 'screens', 'store',
]);

describe('Writer source structure', () => {
  it('keeps new top-level code inside the five application folders', () => {
    const unexpected = readdirSync('src', { withFileTypes: true })
      .filter(({ name }) => !name.startsWith('.'))
      .filter((entry) => entry.isDirectory()
        ? !roots.has(entry.name) && !pending.has(entry.name)
        : !['main.tsx', 'vite-env.d.ts'].includes(entry.name))
      .map(({ name }) => name);
    expect(unexpected).toEqual([]);
  });

  it.each([
    'test/**', 'types/**', 'theme/**', 'i18n/**', 'lib/boot/**', 'lib/routes.*',
    'components/errors/**', 'components/LanguagePicker.*', 'screens/global/**',
    'components/chrome/{Sidebar,SpaceRail,QuickSettings,MobileNav,MobileMore,MobileTabs}/**',
    'components/surfaces/Citations{Pane,SidePanel}.*',
    'components/surfaces/__snapshots__/Citations{Pane,SidePanel}.*',
    'hooks/useCitations.*', 'lib/citations/**', 'lib/bibtex.*',
    'components/help/**', 'lib/help/**', 'store/help.*',
    'components/pairing/**', 'lib/qr/**',
    'components/settings/**',
  ])('keeps the retired path src/%s empty', (pattern) => {
    const files = globSync(pattern, { cwd: 'src', withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map(({ name }) => name);
    expect(files).toEqual([]);
  });
});
