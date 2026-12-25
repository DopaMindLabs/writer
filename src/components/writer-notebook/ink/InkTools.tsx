import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Brush, PaperController, Tool } from '@dopamindlabs/writer-paper';
import { Eraser, Highlighter, Lasso, Pencil, PenTool, Redo2, Undo2 } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { brushes, inkToken } from '@/lib/writerNotebookIntegration/inkPalette';
import { InkBrushSettings } from './InkBrushSettings';

const icons = { pen: PenTool, pencil: Pencil, highlighter: Highlighter, lasso: Lasso, eraser: Eraser };
const isBrush = (tool: Tool): tool is Brush => tool === 'pen' || tool === 'pencil' || tool === 'highlighter';
const tools = [...brushes, 'eraser', 'lasso'] as const;

const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
  const keys = ['Home', 'End', 'ArrowLeft', 'ArrowRight'];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'));
  const current = buttons.findIndex((button) => button === event.target);
  const step = event.key === 'ArrowRight' ? 1 : -1;
  const next = (current + step + buttons.length) % buttons.length;
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : next;
  buttons[index].focus();
};

const useBrushSettings = (api: PaperController, tool: Tool) => {
  const [last, setLast] = useState<Brush>('pen');
  const [open, setOpen] = useState(false);
  const active = useRef<HTMLButtonElement>(null);
  const colour = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  const fromSquare = useRef(false);
  const brush = isBrush(tool) ? tool : last;
  const choose = (next: Tool, square = false) => {
    fromSquare.current = square;
    setLast(brush);
    setOpen(square || (isBrush(next) && next === tool));
    api.setTool(next);
  };
  const close = (event: Event) => {
    if (restore.current) {
      event.preventDefault();
      (fromSquare.current ? colour : active).current?.focus();
      restore.current = false;
    }
  };
  return { open, setOpen, active, colour, brush, choose, close, escape: () => { restore.current = true; } };
};

export const InkTools = ({ api, touch = false }: { api: PaperController; touch?: boolean }) => {
  const { t } = useTranslation('screens');
  const state = useSyncExternalStore((fn) => api.on('state', fn), () => api.getState());
  const settings = useBrushSettings(api, state.tool);
  const [focus, setFocus] = useState<string>(state.tool);
  if (state.readOnly) return null;
  const size = touch ? 'h-11 w-11 [&_svg]:size-5' : 'h-7 w-7';
  const unavailable = (focus === 'undo' && !state.canUndo) || (focus === 'redo' && !state.canRedo);
  const stop = (id: string) => ({
    tabIndex: (unavailable ? state.tool : focus) === id ? 0 : -1,
    onFocus: () => { setFocus(id); },
  });
  const label = (tool: Tool) => {
    const name = t(`ink.${tool}`);
    if (!isBrush(tool)) return name;
    const colour = t('ink.colourNames.' + inkToken(state.brushes[tool].color));
    return t('ink.brushLabel', { tool: name, colour: colour.toLowerCase() });
  };
  const shade = inkToken(state.brushes[settings.brush].color);
  const divider = <span aria-hidden className={cn('mx-1.5 border-l border-rule', touch ? 'h-6' : 'h-4')} />;
  return (
    <Popover open={settings.open} onOpenChange={settings.setOpen}>
      <PopoverAnchor asChild>
        <div role="toolbar" aria-label={t('ink.tools')} onKeyDown={navigate}
          className="flex shrink-0 items-center gap-0.5 border border-rule bg-paper p-1">
          {tools.map((tool) => (
            <IconButton key={tool} {...stop(tool)} ref={state.tool === tool ? settings.active : undefined}
              icon={icons[tool]} label={label(tool)} title={t(`ink.${tool}`)} iconSize="md" strokeWidth={1.5}
              active={state.tool === tool} aria-haspopup={isBrush(tool) && state.tool === tool ? 'dialog' : undefined}
              onClick={() => { settings.choose(tool); }}
              className={cn(size, tool === 'pen' && '[&_svg]:-rotate-90', state.tool === tool && 'bg-ink text-paper hover:bg-ink hover:text-paper')} />
          ))}
          {divider}
          <button type="button" ref={settings.colour} {...stop('colour')} aria-haspopup="dialog"
            aria-label={t('ink.adjustBrush', { tool: t(`ink.${settings.brush}`) })} title={t('ink.inkSettings')}
            onClick={() => { settings.choose(settings.brush, true); }}
            className={cn(size, 'inline-grid place-items-center hover:bg-paper-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink')}>
            <span aria-hidden className={cn('border border-rule', touch ? 'size-[18px]' : 'size-3.5')}
              style={{ backgroundColor: 'var(--' + shade + ')' }} />
          </button>
          {divider}
          <IconButton {...stop('undo')} iconSize="md" className={size} icon={Undo2} label={t('ink.undo')} disabled={!state.canUndo} onClick={() => { api.undo(); }} />
          <IconButton {...stop('redo')} iconSize="md" className={size} icon={Redo2} label={t('ink.redo')} disabled={!state.canRedo} onClick={() => { api.redo(); }} />
        </div>
      </PopoverAnchor>
      <PopoverContent side="top" aria-label={t('ink.inkSettings')} onEscapeKeyDown={settings.escape} onCloseAutoFocus={settings.close}
        className="max-h-[var(--radix-popover-content-available-height)] w-[min(400px,95vw)] overflow-auto p-4 data-[state=closed]:hidden">
        <InkBrushSettings api={api} brush={settings.brush} />
      </PopoverContent>
    </Popover>
  );
};
