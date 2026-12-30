import { useCallback, useEffect, useState } from 'react';
import { getWritePermissionState } from '@/core/sync/folder-sync/folderSync';

export interface FolderPermissionState {
  granted: boolean;
  lapsed: boolean;
  refresh: () => void;
}

export const useFolderPermission = (
  folderName: string | null,
): FolderPermissionState => {
  const [state, setState] = useState<
    Awaited<ReturnType<typeof getWritePermissionState>>
  >('unknown');

  const refresh = useCallback(() => {
    void getWritePermissionState().then(setState);
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => {
      refresh();
    };
    window.addEventListener('focus', onFocus);
    const id = window.setInterval(refresh, 5_000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(id);
    };
  }, [refresh, folderName]);

  return {
    granted: state === 'granted' || state === 'unknown',
    lapsed: state === 'prompt' || state === 'denied',
    refresh,
  };
};
