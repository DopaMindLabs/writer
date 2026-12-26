import { mkdirSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import manifest from '../package.json' with { type: 'json' };
import { macDeviceSync } from './deviceSync.mjs';

// Tauri validates semver. Only the numeric core belongs in the two macOS fields.
const [version] = manifest.version.split(/[-+]/, 1);
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected a numeric major.minor.patch');

const usageDescriptions = macDeviceSync ? `
  <key>NSCameraUsageDescription</key>
  <string>Scan a pairing code from your other device to sync writing.</string>
  <key>NSLocalNetworkUsageDescription</key>
  <string>Connect to your other device on this network to sync writing directly.</string>` : '';

const directory = new URL('./gen/', import.meta.url);
mkdirSync(directory, { recursive: true });
writeFileSync(new URL('version.plist', directory), `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>CFBundleShortVersionString</key>
  <string>${version}</string>
  <key>CFBundleVersion</key>
  <string>${version}</string>${usageDescriptions}
</dict>
</plist>
`);
