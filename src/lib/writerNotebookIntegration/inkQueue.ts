import type { ChangeSet } from '@dopamindlabs/writer-paper/core';

export type SaveState = 'saved' | 'saving' | 'failed';

export const createInkQueue = (
  persist: (changes: ChangeSet) => Promise<void>,
  report: (state: SaveState) => void,
) => {
  const queue: ChangeSet[] = [];
  let status: SaveState = 'saved';
  const notify = (next: SaveState) => { status = next; report(next); };
  const drain = async (): Promise<void> => {
    if (status === 'saving' || !queue.length) return;
    notify('saving');
    try {
      while (queue.length) {
        await persist(queue[0]);
        queue.shift();
      }
      notify('saved');
    } catch {
      notify('failed');
    }
  };
  return {
    add: (changes: ChangeSet) => {
      queue.push(changes);
      if (status === 'saved') void drain();
    },
    pending: () => queue.length > 0,
    retry: () => { void drain(); },
  };
};
