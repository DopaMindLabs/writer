import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Writer source structure', () => {
  it('keeps implementation code inside the five application folders', () => {
    const entries = readdirSync('src', { withFileTypes: true })
      .filter(({ name }) => !name.startsWith('.'));
    const folders = entries.filter((entry) => entry.isDirectory());
    const files = entries.filter((entry) => !entry.isDirectory());

    expect(folders.map(({ name }) => name).sort()).toEqual([
      'app', 'core', 'editor', 'features', 'shared',
    ]);
    expect(files.map(({ name }) => name).sort()).toEqual(['main.tsx', 'vite-env.d.ts']);
  });
});
