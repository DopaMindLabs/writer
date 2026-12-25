import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { Button as DirectButton } from '@dopamindlabs/writer-ui/Button';
import { Button, QrScanInput, SearchableMenuList } from '@dopamindlabs/writer-ui';
import { QrScanInput as Scanner } from '@dopamindlabs/writer-ui/QrScanInput';
import { SearchableMenuList as Menu } from '@dopamindlabs/writer-ui/SearchableMenuList';

describe('Writer UI package', () => {
  it('keeps icon artwork out of Writer snapshots', () => {
    const files = globSync('src/**/*.snap');
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const markup = readFileSync(file, 'utf8');
      expect(markup, file).not.toMatch(/<svg\b[^>]*class="lucide\b[^>]*>\s*<(?:path|circle|line|rect|polygon|polyline|ellipse)\b/);
    }
  });

  it('supplies the web and desktop launcher assets from the installed package', () => {
    const resolve = createRequire(import.meta.url).resolve;
    for (const file of ['favicon.svg', 'icon.svg', 'icon-maskable.svg', 'icon-monochrome.svg',
      'apple-touch-icon.png', 'pwa-192.png', 'pwa-512.png', 'pwa-maskable-512.png']) {
      expect(readFileSync(resolve(`@dopamindlabs/writer-ui/icons/web/monogram-${file}`)).length).toBeGreaterThan(0);
    }
    for (const file of ['monogram.icns', 'monogram.png']) {
      expect(readFileSync(resolve(`@dopamindlabs/writer-ui/icons/desktop/${file}`)).length).toBeGreaterThan(0);
    }
  });

  it('pins the manifest and lockfile to the same Writer UI commit', () => {
    const manifest: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
    const lock: unknown = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    const name = '@dopamindlabs/writer-ui';
    if (!manifest || typeof manifest !== 'object' || !('dependencies' in manifest)) {
      throw new Error('Missing Writer dependencies');
    }
    const deps = manifest.dependencies;
    if (!deps || typeof deps !== 'object' || !(name in deps) || typeof deps[name] !== 'string') {
      throw new Error('Missing Writer UI dependency');
    }
    expect(deps).not.toHaveProperty('lucide-react');
    const spec = deps[name];
    expect(spec).toMatch(/^git\+https:\/\/github\.com\/DopaMindLabs\/writer-ui\.git#[a-f0-9]{40}$/);
    const sha = spec.split('#')[1];
    const resolved: unknown = expect.stringMatching(
      new RegExp(`^git\\+(?:https://|ssh://git@)github\\.com/DopaMindLabs/writer-ui\\.git#${sha}$`),
    );
    expect(lock).toMatchObject({
      packages: {
        '': { dependencies: { [name]: spec } },
        [`node_modules/${name}`]: { resolved },
      },
    });
  });

  it('resolves flat and nested public entries to the same components', () => {
    expect(DirectButton).toBe(Button);
    expect(Scanner).toBe(QrScanInput);
    expect(Menu).toBe(SearchableMenuList);
  });
});
