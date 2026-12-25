import { useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Move, X } from '@/components/libs/icons';
import { Button } from '@/components/ui/Button';
import { IconButton, Icon } from '@/components/ui/icon';

const directions = [
  ['left', ArrowLeft, -1, 0], ['up', ArrowUp, 0, -1],
  ['down', ArrowDown, 0, 1], ['right', ArrowRight, 1, 0],
] as const;

const useSelectionPosition = (api: PaperController, ids: readonly string[]) => {
  const view = useSyncExternalStore((fn) => api.on('viewport', fn), () => api.getViewport());
  const doc = useSyncExternalStore((fn) => api.on('change', fn), () => api.getDocument());
  const selected = new Set(ids);
  let min = Infinity;
  let max = -Infinity;
  for (const stroke of doc.strokes) {
    if (!selected.has(stroke.id)) continue;
    for (const point of stroke.points) {
      min = Math.min(min, point.x - stroke.style.width);
      max = Math.max(max, point.y + stroke.style.width);
    }
  }
  return {
    left: 'clamp(0px, calc(50% + ' + String((min - view.x) * view.zoom - 4) + 'px), 100% - 310px)',
    top: 'clamp(0px, calc(50% + ' + String((max - view.y) * view.zoom + 16) + 'px), 100% - 114px)',
  };
};

export const InkSelection = ({ api, ids }: { api: PaperController; ids: readonly string[] }) => {
  const { t } = useTranslation('screens');
  const [moving, setMoving] = useState(false);
  const style = useSelectionPosition(api, ids);
  return (
    <div role="group" aria-label={t('ink.strokes', { count: ids.length })}
      className="absolute z-10 flex max-w-full flex-wrap items-center gap-2 border border-rule bg-paper px-3 py-1 shadow-overlay-popover" style={style}>
      <Button kind="bare" size="none" className="h-7 text-xs" aria-pressed={moving} onClick={() => { setMoving(!moving); }}>
        <Icon icon={Move} />{t('ink.move')}
      </Button>
      <Button kind="bare" size="none" className="h-7 text-xs" onClick={() => { api.deleteSelection(); }}><Icon icon={X} />{t('ink.delete')}</Button>
      <Button kind="bare" size="none" className="h-7 border-l border-rule pl-2 text-xs" onClick={() => { api.select([]); }}>{t('ink.done')}</Button>
      {moving && <div className="flex basis-full justify-center">
        {directions.map(([key, icon, x, y]) => (
          <IconButton key={key} icon={icon} label={t(`ink.${key}`)} onClick={() => { api.moveSelection(x * 5, y * 5); }} />
        ))}
      </div>}
      <p className="sr-only">{t('ink.selectionHint')}</p>
    </div>
  );
};
