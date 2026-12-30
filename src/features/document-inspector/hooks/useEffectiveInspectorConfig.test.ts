import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { db } from '@/core/database/db';
import { setGlobalToggle, setSpaceToggle } from '@/features/document-inspector/utils/config';
import { useEffectiveInspectorConfig } from './useEffectiveInspectorConfig';

afterEach(async () => {
  await db.docInspectorConfigs.clear();
});

describe('useEffectiveInspectorConfig', () => {
  it('resolves the global default when the space inherits', async () => {
    await setGlobalToggle('wordLimit', false);
    const { result } = renderHook(() => useEffectiveInspectorConfig('s1'));
    await waitFor(() => {
      expect(result.current.effective.wordLimit).toBe(false);
    });
    expect(result.current.effective.status).toBe(true);
  });

  it('lets a space override the global default back on', async () => {
    await setGlobalToggle('wordLimit', false);
    await setSpaceToggle('s1', 'wordLimit', 'on');
    const { result } = renderHook(() => useEffectiveInspectorConfig('s1'));
    await waitFor(() => {
      expect(result.current.effective.wordLimit).toBe(true);
    });
  });
});
