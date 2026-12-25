import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { Minus, Plus, Scan } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { Button } from '@/components/ui/Button';

export const InkZoom = ({ api }: { api: PaperController }) => {
  const { t } = useTranslation('screens');
  const view = useSyncExternalStore((fn) => api.on('viewport', fn), () => api.getViewport());
  const zoom = (value: number) => {
    api.setViewport({ ...view, zoom: Math.min(256, Math.max(1e-8, value)) });
  };
  const percent = Math.round(view.zoom * 100);
  return (
    <div role="group" aria-label={t('ink.zoom')} className="paper-zoom absolute bottom-4 right-4 flex items-center gap-0.5 border border-rule bg-paper p-1">
      <IconButton icon={Minus} iconSize="md" label={t('ink.zoomOut')} onClick={() => { zoom(view.zoom / 1.25); }} />
      <Button kind="bare" size="none" className="h-7 min-w-9 text-xs font-normal tracking-normal text-ink-3 hover:bg-paper-2 hover:text-ink"
        aria-label={t('ink.resetZoom', { percent })} onClick={() => { zoom(1); }}>{percent}%</Button>
      <IconButton icon={Plus} iconSize="md" label={t('ink.zoomIn')} onClick={() => { zoom(view.zoom * 1.25); }} />
      <span className="mx-1.5 h-4 border-l border-rule" aria-hidden />
      <IconButton icon={Scan} iconSize="md" label={t('ink.fit')} title={t('ink.fit')} onClick={() => { api.fitToContent(); }} />
    </div>
  );
};
