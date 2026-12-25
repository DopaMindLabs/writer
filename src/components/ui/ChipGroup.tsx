import { Chip } from './Chip';

interface ChipGroupBaseProps {
  label?: string;
  className?: string;
}

export interface ChipGroupIndexProps extends ChipGroupBaseProps {
  options: string[];
  swatches?: readonly string[];
  active: number;
  onChange?: (index: number) => void;
}

export interface ChipGroupOption {
  label: string;
  value: number;
}

export interface ChipGroupValueProps extends ChipGroupBaseProps {
  options: ChipGroupOption[];
  value: number;
  onChange?: (value: number) => void;
}

export type ChipGroupProps = ChipGroupIndexProps | ChipGroupValueProps;

const isValueMode = (props: ChipGroupProps): props is ChipGroupValueProps =>
  'value' in props;

const wrapperClass = (className?: string): string =>
  ['flex flex-wrap gap-1.5', className].filter(Boolean).join(' ');

export const ChipGroup = (props: ChipGroupProps) => {
  if (isValueMode(props)) {
    const { options, value, onChange, label, className } = props;
    return (
      <div role="group" aria-label={label} className={wrapperClass(className)}>
        {options.map((option) => (
          <Chip
            key={option.value}
            active={option.value === value}
            onClick={() => onChange?.(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
    );
  }

  const { options, active, onChange, label, className } = props;
  return (
    <div role="group" aria-label={label} className={wrapperClass(className)}>
      {options.map((option, index) => (
        <Chip
          key={option}
          active={index === active}
          aria-label={props.swatches ? option : undefined}
          title={props.swatches ? option : undefined}
          className={props.swatches ? 'relative h-7 w-7 p-0 text-[0] focus-visible:ring-offset-2' : undefined}
          style={props.swatches ? { backgroundColor: props.swatches[index] } : undefined}
          onClick={() => onChange?.(index)}
        >
          {props.swatches ? (index === active ? (
            <span aria-hidden className="flex h-4 w-4 items-center justify-center bg-paper text-[11px] text-ink">✓</span>
          ) : null) : option}
        </Chip>
      ))}
    </div>
  );
};
