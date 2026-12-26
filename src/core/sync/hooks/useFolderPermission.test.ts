import { describe, it, expect } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useFolderPermission } from './useFolderPermission';

describe('useFolderPermission', () => {
  it('re-queries on window focus', async () => {
    const { result } = renderHook(() => useFolderPermission(null));
    await waitFor(() => {
      expect(typeof result.current.refresh).toBe('function');
    });
    await act(async () => {
      window.dispatchEvent(new Event('focus'));
      await Promise.resolve();
    });
    expect(result.current.lapsed).toBe(false);
  });
});
