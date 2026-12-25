import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPaper, type Brush, type PaperController } from '@dopamindlabs/writer-paper';
import { preparePaper } from '@/components/writer-notebook/ink/useInkSession';
import { inkColour } from '@/lib/writerNotebookIntegration/inkPalette';
import '@/i18n';

export const sampleMenu = {
  actions: { canMoveEarlier: true, canMoveLater: false, moveEarlier: () => {}, moveLater: () => {}, deletePage: () => {} },
  onInvalid: () => {}, saveCopy: () => {}, replace: () => {},
};

const idle = () => undefined;

interface ExampleProps {
  brush?: Brush;
  readOnly?: boolean;
  overlay?: boolean;
  children: (api: PaperController, slot: HTMLElement | null) => ReactNode;
}

export const InkStory = ({ children, brush, readOnly = false, overlay = false }: ExampleProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [api, setApi] = useState<PaperController>();
  useSyncExternalStore((fn) => api?.on('state', fn) ?? idle, () => api?.getState());
  useEffect(() => {
    if (!container.current) return;
    const paper = createPaper({
      container: container.current, label: 'Paper page', readOnly,
      initialDocument: {
        version: 1, guide: 'ruled',
        strokes: [{
          id: 'wave', order: 0, brush: 'pen', style: { color: inkColour('pen-2'), width: 3, opacity: 1 },
          points: Array.from({ length: 60 }, (_, i) => ({ x: i * 3 - 90, y: Math.sin(i / 6) * 9 })),
        }],
      },
      initialViewport: { x: 0, y: 0, zoom: 1 },
    });
    const disconnect = preparePaper(paper, container.current);
    if (brush) paper.setTool(brush);
    else if (!readOnly) paper.select(['wave']);
    setApi(paper);
    return () => { disconnect(); paper.destroy(); };
  }, [brush, readOnly]);
  return (
    <div className="w-[min(640px,85vw)]">
      <div className="flex items-center gap-2" ref={setSlot} />
      <div className="relative min-h-72 border border-rule bg-paper">
        <div ref={container} className="absolute inset-0" />
        <div className={overlay ? 'contents' : 'relative w-fit bg-paper'}>{api && children(api, slot)}</div>
      </div>
    </div>
  );
};
