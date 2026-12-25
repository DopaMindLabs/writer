import { useId } from 'react';
import { SliderPrimitive } from '@/components/libs/primitives';
import { Eyebrow } from './Eyebrow';

export interface SliderProps {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly readout: string;
  readonly valueText: string;
  readonly onChange: (value: number) => void;
}

const taper = 'M0.5 13 L365.5 3 V25 L0.5 15 Z';

export const Slider = ({ label, min, max, step, value, readout, valueText, onChange }: SliderProps) => {
  const labelId = useId();
  const unfilled = 100 * (max - value) / (max - min);
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between">
        <Eyebrow size={12} id={labelId}>{label}</Eyebrow>
        <span aria-hidden className="font-sans text-xs tracking-normal text-ink-3">{readout}</span>
      </div>
      <SliderPrimitive.Root className="relative flex h-7 w-full cursor-pointer touch-none select-none items-center"
        min={min} max={max} step={step} value={[value]} onValueChange={([next]) => { onChange(next); }}>
        <SliderPrimitive.Track data-testid="slider-track" className="h-full grow">
          <svg aria-hidden className="block h-full w-full" viewBox="0 0 366 28" preserveAspectRatio="none">
            <path d={taper} vectorEffect="non-scaling-stroke" className="fill-paper stroke-ink-3" />
            <path d={taper} vectorEffect="non-scaling-stroke" className="fill-ink stroke-ink"
              style={{ clipPath: 'inset(0 ' + String(unfilled) + '% 0 0)' }} />
          </svg>
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb aria-labelledby={labelId} aria-valuetext={valueText}
          className="block h-7 w-3 border border-ink bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" />
      </SliderPrimitive.Root>
    </div>
  );
};
