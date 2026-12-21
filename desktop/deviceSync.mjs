import { env } from 'node:process';

// Keep the bundled UI and the macOS permission declarations in step.
// An explicit value other than 1 keeps the build offline-only.
export const macDeviceSync = (env.WRITER_MAC_DEVICE_SYNC ?? '1') === '1';
