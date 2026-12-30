import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';

const root = dirname(createRequire(import.meta.url).resolve('@dopamindlabs/writer-pdf/annotations'));
const sources = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.js'))
  .map((name) => [name, readFileSync(join(root, name), 'utf8')] as const);

const BANNED = /from ['"](@\/|react-pdf|pdfjs|react-i18next|dexie)/;

describe('pdf-annotator module boundary', () => {
  it('imports nothing from the app, the engine, i18n or the db', () => {
    const offenders: string[] = [];
    // Guard against a vacuous pass if the glob ever stops matching files.
    expect(sources.length).toBeGreaterThan(5);
    for (const [path, source] of sources) {
      source.split('\n').forEach((line, index) => {
        if (BANNED.test(line)) offenders.push(`${path}:${(index + 1).toString()}: ${line.trim()}`);
      });
    }
    expect(offenders).toEqual([]);
  });
});
