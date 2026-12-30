import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { db } from '@/core/database/db';
import { setGlobalToggle } from '@/features/document-inspector/utils/config';
import { useGlobalInspectorConfig } from './useGlobalInspectorConfig';

afterEach(async () => {
  await db.docInspectorConfigs.clear();
});

describe('useGlobalInspectorConfig', () => {
  it('defaults to all-on before any row is written', async () => {
    const { result } = renderHook(() => useGlobalInspectorConfig());
    await waitFor(() => {
      expect(result.current.status).toBe('on');
    });
    expect(result.current.highlightOverLimit).toBe('on');
  });

  it('reflects a written global toggle', async () => {
    await setGlobalToggle('dueDate', false);
    const { result } = renderHook(() => useGlobalInspectorConfig());
    await waitFor(() => {
      expect(result.current.dueDate).toBe('off');
    });
  });
});
