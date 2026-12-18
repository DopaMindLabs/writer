import { invoke } from '@tauri-apps/api/core';

export const saveExport = async (blob: Blob, filename: string): Promise<boolean> => {
  const name = filename.replace(/[\\/:]/g, '-').replace(/^\.+/, '_');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return invoke<boolean>('save_export', bytes, {
    headers: { 'x-writer-filename': encodeURIComponent(name) },
  });
};
