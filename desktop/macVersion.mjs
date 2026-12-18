import { mkdirSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import manifest from '../package.json' with { type: 'json' };

// Tauri validates semver. Only the numeric core belongs in the two macOS fields.
const [version] = manifest.version.split(/[-+]/, 1);
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a numeric major.minor.patch');

const directory = new URL('./gen/', import.meta.url);
mkdirSync(directory, { recursive: true });
writeFileSync(new URL('version.plist', directory), `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>CFBundleShortVersionString</key>
  <string>${version}</string>
  <key>CFBundleVersion</key>
  <string>${version}</string>
</dict>
</plist>
`);
