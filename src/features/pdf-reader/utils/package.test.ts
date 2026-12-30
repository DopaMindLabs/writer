import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { dirname, join, sep } from 'node:path';
import { readFileSync } from 'node:fs';
import manifest from '@dopamindlabs/writer-pdf/package.json';

describe('Writer PDF package', () => {
  it('pins the manifest and lockfile to the same Writer PDF commit', () => {
    const writer: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
    const lock: unknown = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    const name = '@dopamindlabs/writer-pdf';
    if (!writer || typeof writer !== 'object' || !('dependencies' in writer)) {
      throw new Error('Missing Writer dependencies');
    }
    const deps = writer.dependencies;
    if (!deps || typeof deps !== 'object' || !(name in deps) || typeof deps[name] !== 'string') {
      throw new Error('Missing Writer PDF dependency');
    }
    const spec = deps[name];
    expect(spec).toMatch(/^git\+https:\/\/github\.com\/DopaMindLabs\/writer-pdf\.git#[a-f0-9]{40}$/);
    // npm may canonicalise a GitHub URL to SSH in the resolved entry.
    const sha = spec.split('#')[1];
    const resolved: unknown = expect.stringMatching(
      new RegExp(`^git\\+(?:https://|ssh://git@)github\\.com/DopaMindLabs/writer-pdf\\.git#${sha}$`),
    );
    expect(lock).toMatchObject({
      packages: {
        '': { dependencies: { [name]: spec } },
        [`node_modules/${name}`]: { version: manifest.version, resolved },
      },
    });
  });

  it('resolves the viewer and annotator from one installed build', () => {
    const resolve = createRequire(import.meta.url).resolve;
    const root = dirname(resolve('@dopamindlabs/writer-pdf/package.json'));
    for (const suffix of ['', '/annotations', '/bytes', '/worker']) {
      const entry = resolve(`@dopamindlabs/writer-pdf${suffix}`);
      expect(entry.startsWith(join(root, 'lib') + sep)).toBe(true);
    }
  });
});
