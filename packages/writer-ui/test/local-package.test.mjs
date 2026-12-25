import { URL } from 'node:url';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('installs independently under the public scope', () => {
  assert.equal(pkg.name, '@dopamindlabs/writer-ui');
  assert.equal(pkg.private, true);
  assert.equal(pkg.peerDependenciesMeta['react-router-dom'].optional, true);
  assert.equal('writer-qr' in pkg.dependencies, false);
  assert.equal(Object.keys(pkg.exports).filter(key => key !== '.' && !key.endsWith('.css')).length, 63);
});

test('each public entry loads from the built package with declarations', async () => {
  for (const [path, entry] of Object.entries(pkg.exports)) {
    if (path.endsWith('.css')) continue;
    const name = pkg.name + path.slice(1);
    assert.ok(import.meta.resolve(name).endsWith(entry.default.slice(1)), name);
    const declarations = readFileSync(new URL('../' + entry.types, import.meta.url), 'utf8');
    assert.doesNotMatch(declarations, /writer-qr|['"]@\//, name);
    assert.ok(Object.keys(await import(name)).length, name);
  }
});

test('compiled stylesheet exposes four themes and component styles', () => {
  const css = readFileSync(new URL(import.meta.resolve(pkg.name + '/styles.css')), 'utf8');
  for (const key of [':root', 'hc-light', 'hc-dark', 'dark', '--ink:', '--paper:', '.bg-ink', '.text-paper', '.shadow-overlay-dialog', 'prefers-reduced-motion']) {
    assert.ok(css.includes(key), key);
  }
});
