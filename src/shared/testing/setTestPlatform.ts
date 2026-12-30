import { vi } from 'vitest';

export const setTestPlatform = (platform: 'macOS' | 'Windows') => {
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform === 'macOS' ? 'MacIntel' : 'Win32');
};
