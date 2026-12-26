import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { InkPageMenu, type InkPageMenuProps } from './InkPageMenu';
import { InkStatus } from './InkStatus';
import type { SaveState } from '@/lib/writerNotebookIntegration/inkQueue';

interface InkChromeProps extends InkPageMenuProps {
  statusSlot?: HTMLElement | null;
  toolSlot: HTMLElement | null;
  status: SaveState;
}

export const InkChrome = ({ statusSlot, toolSlot, status, ...menu }: InkChromeProps) => {
  const { api } = menu;
  // Both portal contents read the live controller state, including read-only mode.
  useSyncExternalStore((fn) => api.on('state', fn), () => api.getState());
  return (
    <>
      {statusSlot && createPortal(<InkStatus api={api} status={status} />, statusSlot)}
      {toolSlot && createPortal(<InkPageMenu {...menu} />, toolSlot)}
    </>
  );
};
