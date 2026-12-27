import { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { IconButton } from '@/components/ui/icon';
import { MoreHorizontal } from '@/components/libs/icons';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { PillToggle } from '@/components/ui/PillToggle';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const modes = ['off', 'ruled', 'grid'] as const;

export const InkGuidePanel = ({ api, restoreFocus }: { api: PaperController; restoreFocus?: () => void }) => {
  const { t } = useTranslation('screens');
  const description = useId();
  const escape = useRef(false);
  const state = api.getState();
  const inputs = [
    { label: t('ink.finger'), on: state.fingerDrawing, set: (value: boolean) => { api.setFingerDrawing(value); } },
    { label: t('ink.palm'), on: state.palmRejection, set: (value: boolean) => { api.setPalmRejection(value); } },
  ];
  return (
    <PopoverContent align="end" className="grid max-h-[var(--radix-popover-content-available-height)] w-[min(400px,95vw)] gap-2 overflow-auto p-4 data-[state=closed]:hidden"
      aria-label={t('ink.guides')} aria-describedby={description}
      onEscapeKeyDown={() => { escape.current = true; }}
      onCloseAutoFocus={(event) => {
        if (escape.current && restoreFocus) {
          event.preventDefault();
          restoreFocus();
        }
        escape.current = false;
      }}>
      <p className="sr-only" id={description}>{t('ink.guideHint')} {t('ink.fingerHint')} {t('ink.palmHint')} {t('ink.zoomHint')}</p>
      <Eyebrow size={12}>{t('ink.guides')}</Eyebrow>
      <ChipGroup label={t('ink.guides')} options={modes.map((mode) => t(`ink.${mode}`))}
        active={modes.indexOf(state.guide)} onChange={(index) => { api.setGuide(modes[index]); }} />
      <Eyebrow className="mt-2" size={12}>{t('ink.input')}</Eyebrow>
      {inputs.map(({ label, set, on }) => (
        <div className="flex items-center justify-between gap-3 border-b border-rule-s py-1.5" key={label}>
          <span className="text-[13px] text-ink">{label}</span>
          <PillToggle label={label} on={on} onToggle={() => { set(!on); }} className="shrink-0" />
        </div>
      ))}
      <Eyebrow size={12}>{t('ink.zoom')}</Eyebrow>
      <div className="flex flex-wrap items-center gap-3">
        <Button kind="bare" size="none" className="min-h-6 text-xs underline underline-offset-4" onClick={() => { api.fitToContent(); }}>{t('ink.fit')}</Button>
        <Button kind="bare" size="none" className="min-h-6 text-xs underline underline-offset-4" onClick={() => { api.setViewport({ ...api.getViewport(), zoom: 1 }); }}>100%</Button>
      </div>
    </PopoverContent>
  );
};

export const InkGuides = ({ api, touch = false }: { api: PaperController; touch?: boolean }) => {
  const { t } = useTranslation('screens');
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton icon={MoreHorizontal} className={touch ? 'h-11 w-11' : undefined} label={t('ink.guides')} />
      </PopoverTrigger>
      <InkGuidePanel api={api} />
    </Popover>
  );
};
