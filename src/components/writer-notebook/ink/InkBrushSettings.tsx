import { useTranslation } from 'react-i18next';
import type { Brush, PaperController } from '@dopamindlabs/writer-paper';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Slider } from '@/components/ui/Slider';
import { brushes, inkColour, inkToken, opacitySteps, swatches, widths } from '@/lib/writerNotebookIntegration/inkPalette';

export const InkBrushSettings = ({ api, brush }: { api: PaperController; brush: Brush }) => {
  const { t } = useTranslation('screens');
  const style = api.getBrush(brush);
  const colours = swatches[brush];
  const token = inkToken(style.color);
  const shade = 'var(--' + token + ')';
  const { min, max, step } = widths[brush];
  const width = t('ink.pixels', { count: style.width });
  const highlight = brush === 'highlighter';
  const preview = t('ink.preview', {
    colour: t('ink.colourNames.' + token).toLowerCase(), tool: t(`ink.${brush}`).toLowerCase(),
    width, opacity: Math.round(style.opacity * 100),
  });
  return (
    <div className="grid gap-3.5">
      <div className="grid gap-1.5">
        <Eyebrow size={12}>{t('ink.tool')}</Eyebrow>
        <ChipGroup label={t('ink.tool')} options={brushes.map((b) => t(`ink.${b}`))}
          active={brushes.indexOf(brush)} onChange={(i) => { api.setTool(brushes[i]); }} />
      </div>
      <div className="grid gap-1.5">
        <Eyebrow size={12}>{t('ink.colour')}</Eyebrow>
        <ChipGroup label={t('ink.colour')} swatches={colours.map((name) => 'var(--' + name + ')')}
          options={colours.map((name) => t('ink.colourNames.' + name))}
          active={colours.indexOf(token)} onChange={(i) => { api.setBrush(brush, { color: inkColour(colours[i]) }); }} />
      </div>
      <Slider label={t('ink.width')} min={min} max={max} step={step} value={style.width}
        readout={t('ink.widthReadout', { width: style.width })} valueText={width}
        onChange={(next) => { api.setBrush(brush, { width: next }); }} />
      <div className="grid gap-1.5">
        <Eyebrow size={12}>{t('ink.opacity')}</Eyebrow>
        <ChipGroup label={t('ink.opacity')} options={opacitySteps.map((v) => String(v * 100) + '%')}
          active={opacitySteps.indexOf(style.opacity)} onChange={(i) => { api.setBrush(brush, { opacity: opacitySteps[i] }); }} />
      </div>
      <div role="img" className="relative flex h-14 items-center border border-rule px-3" aria-label={preview}>
        <svg width="200" height="48" viewBox="0 0 200 48" aria-hidden>
          <path d={highlight ? 'M0 24 H200' : 'M12 27 Q34 3 65 23 T119 24 T182 24'} fill="none" strokeLinecap={highlight ? 'butt' : 'round'}
            stroke={shade} strokeWidth={style.width} opacity={style.opacity} />
        </svg>
        {highlight && <span className="absolute left-5 font-serif italic text-ink [[data-theme^=hc-]_&]:bg-paper/80">
          {t('ink.sample')}
        </span>}
      </div>
      <p className="font-serif text-[13px] italic text-ink-3">{t('ink.brushHint')}</p>
    </div>
  );
};
