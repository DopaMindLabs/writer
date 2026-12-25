import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';

const from = fileURLToPath(new URL('../styles/index.css', import.meta.url));
const to = fileURLToPath(new URL('../dist/styles.css', import.meta.url));
const result = await postcss([tailwind({ optimize: true })]).process(
  await readFile(from, 'utf8'), { from, to },
);

for (const warning of result.warnings()) process.emitWarning(warning.toString());
await writeFile(to, result.css);
