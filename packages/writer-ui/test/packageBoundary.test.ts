import { globSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { preProcessFile } from 'typescript';
import { describe, expect, it } from 'vitest';

const source = resolve(import.meta.dirname, '../src');

describe('writer-ui', () => {
  it('keeps components, stories and tests independent of the Writer app', () => {
    const files = globSync('**/*.{ts,tsx}', { cwd: source });
    expect(files).toContain('Button.tsx');

    const violations = files.flatMap((file) => {
      const path = join(source, file);
      const { importedFiles } = preProcessFile(readFileSync(path, 'utf8'), true, true);
      return importedFiles.flatMap(({ fileName }) => {
        const outside = fileName.startsWith('.') &&
          !resolve(dirname(path), fileName).startsWith(source + sep);
        const writerImport = /^(?:@\/|writer-|@dopamindlabs\/writer-)/.test(fileName);
        return outside || writerImport ? [`${file} imports ${fileName}`] : [];
      });
    });
    expect(violations).toEqual([]);
  });
});
