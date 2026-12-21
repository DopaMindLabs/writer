import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import manifest from '@dopamindlabs/writer-pdf/package.json';
import { readFileSync } from 'node:fs';

describe('Writer PDF package', () => {
  it('installs the viewer and annotator from one versioned archive', () => {
    const resolve = createRequire(import.meta.url).resolve;
    const root = dirname(resolve('@dopamindlabs/writer-pdf/package.json'));
    const writer: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(writer).toMatchObject({
      dependencies: {
        '@dopamindlabs/writer-pdf': `file:vendor/dopamindlabs-writer-pdf-${manifest.version}.tgz`,
      },
    });
    for (const suffix of ['', '/annotations', '/bytes', '/worker']) {
      expect(resolve(`@dopamindlabs/writer-pdf${suffix}`)).toContain(join(root, 'lib'));
    }
  });
});
