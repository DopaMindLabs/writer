import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createPaper, type PaperController, type Viewport } from '@dopamindlabs/writer-paper';
import type { WriterNotebookAsset } from '@/db/schema';
import { inkDiff } from '@/lib/writerNotebookIntegration/inkDocument';
import { brushes, displayPalette, inkColour, swatches, widths } from '@/lib/writerNotebookIntegration/inkPalette';
import { loadInk, saveInk, type WriterInkPage } from '@/lib/writerNotebookIntegration/inkStore';
import { createInkQueue, type SaveState } from '@/lib/writerNotebookIntegration/inkQueue';

const hasCoordinates = (value: unknown): value is Record<'x' | 'y' | 'zoom', unknown> =>
  !!value && typeof value === 'object' && 'x' in value && 'y' in value && 'zoom' in value;

const restore = (key: string): Viewport | undefined => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!hasCoordinates(value)) return;
    const { x, y, zoom } = value;
    const valid = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    if (valid(x) && valid(y) && valid(zoom) && zoom > 0 && zoom <= 256) return { x, y, zoom };
  } catch {
    // Device-local view preferences are optional.
    return undefined;
  }
};

export const preparePaper = (api: PaperController, host: HTMLElement) => {
  const root = host.closest('[data-theme]') ?? document.documentElement;
  for (const brush of brushes) api.setBrush(brush, {
    color: inkColour(swatches[brush][0]), width: widths[brush].initial,
    opacity: brush === 'pen' ? 1 : 0.8,
  });
  const update = () => { api.setDisplayPalette(displayPalette(root)); };
  update();
  const observer = new MutationObserver(update);
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return () => { observer.disconnect(); };
};

// Defer in-app navigation while the last gesture is committing. If persistence
// fails, keep the page mounted so the user can retry or download the drawing.
const usePendingNavigation = (pending: () => boolean, status: SaveState) => {
  const blocker = useBlocker(pending);
  const leaving = useRef(false);
  useEffect(() => {
    if (blocker.state === 'blocked' && status === 'saved' && !pending()) blocker.proceed();
  }, [blocker, status, pending]);
  if (blocker.state !== 'blocked' || status !== 'failed') return;
  return {
    proceed: () => { leaving.current = true; blocker.proceed(); },
    reset: () => { if (!leaving.current) blocker.reset(); },
  };
};

export const useInkSession = (page: WriterInkPage, assets: readonly WriterNotebookAsset[]) => {
  const { t } = useTranslation('screens');
  const node = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<PaperController>();
  const [status, setStatus] = useState<SaveState>('saved');
  const [failed, setFailed] = useState(false);
  const [target] = useState(page);
  const [queue] = useState(() => createInkQueue((edit) => saveInk(target, edit), setStatus));
  const blocked = usePendingNavigation(queue.pending, status);
  const [label] = useState(() => t('ink.surface'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!node.current) return;
    const paper = createPaper({ container: node.current, label, readOnly: true });
    const disconnect = preparePaper(paper, node.current);
    paper.on('change', ({ changes }) => { queue.add(changes); });
    paper.on('error', () => { setFailed(true); });
    setApi(paper);
    const warn = (event: BeforeUnloadEvent) => { if (queue.pending()) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => {
      disconnect();
      window.removeEventListener('beforeunload', warn);
      paper.destroy();
    };
  }, [label, queue]);

  useEffect(() => {
    if (!api || status !== 'saved') return;
    let stale = false;
    const key = 'writer-ink-view:' + target.spaceId + ':' + target.id;
    void loadInk(target).then((doc) => {
      if (stale || queue.pending()) return;
      if (ready) api.applyExternal(inkDiff(api.getDocument(), doc));
      else {
        api.loadDocument(doc, restore(key));
        api.setReadOnly(false);
        api.on('viewport', (view) => {
          try { localStorage.setItem(key, JSON.stringify(view)); }
          catch { /* The drawing remains available without a saved viewport. */ }
        });
        setReady(true);
      }
      setFailed(false);
    }).catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [api, target, assets, page.guide, queue, ready, status]);

  return { node, api: ready ? api : undefined, status, queue, failed, blocked };
};
