import { useEffect, useRef, useState } from 'react';
import { exportSVG } from '@dopamindlabs/writer-paper/export';
import type { InkPage } from 'writer-notebook/core';
import type { WriterNotebookAsset } from '@/db/schema';
import { readInk } from '@/lib/writerNotebookIntegration/inkDocument';

export const useInkThumbnail = (page?: InkPage, assets?: readonly WriterNotebookAsset[]) => {
  const [preview, setPreview] = useState<Blob>();
  const rendered = useRef<string>('');
  useEffect(() => {
    if (!page || !assets) {
      rendered.current = '';
      setPreview(undefined);
      return;
    }
    // A notebook-wide live query changes when any page receives a stroke.
    // Only re-render thumbnails whose own ink changed.
    const version = JSON.stringify([page.id, ...assets.map((a) => [a.id, a.mutationId])]);
    if (rendered.current === version) return;
    let cancelled = false;
    void readInk(page, assets).then(async (doc) => {
      const image = await exportSVG(doc, { maxEdge: 128, background: 'white' });
      if (cancelled) return;
      rendered.current = version;
      setPreview(image);
    }).catch(() => {
      if (!cancelled) setPreview(undefined);
    });
    return () => { cancelled = true; };
  }, [page, assets]);
  return preview;
};
