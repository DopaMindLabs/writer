import { fileURLToPath } from 'node:url';
import manifest from '../packages/writer-ui/package.json' with { type: 'json' };

const packageRoot = new URL('../packages/writer-ui/', import.meta.url);

/** Use the workspace's public source entries without requiring a library build. */
const writerUiAliases = Object.entries(manifest.exports).map(([key, target]) => {
  const name = manifest.name + key.slice(1);
  const source = typeof target === 'string' ? target : target['writer-source'];
  return {
    find: new RegExp('^' + name.replaceAll('.', '\\.') + '$'),
    replacement: fileURLToPath(new URL(source, packageRoot)),
  };
});

export const writerUiResolve = {
  alias: writerUiAliases,
  dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom'],
};
