import { useMemo } from 'react';
import { Select } from './Select.js';

const getOptionLabel = (code: string): string => {
  try {
    const nativeFmt = new Intl.DisplayNames([code], { type: 'language' });
    const englishFmt = new Intl.DisplayNames(['en'], { type: 'language' });
    const native = nativeFmt.of(code);
    const english = englishFmt.of(code);
    if (!native || !english) return code;
    if (native.toLowerCase() === english.toLowerCase()) return english;
    return `${native} (${english})`;
  } catch {
    return code;
  }
};

export interface LanguagePickerProps {
  readonly languages: readonly string[];
  readonly value: string;
  readonly onChange: (language: string) => void;
  readonly ariaLabel: string;
  readonly className?: string;
  readonly 'data-testid'?: string;
}

export const LanguagePicker = ({
  languages,
  value,
  onChange,
  ariaLabel,
  ...props
}: LanguagePickerProps) => {
  const options = useMemo(
    () => languages.map((code) => ({ value: code, label: getOptionLabel(code) })),
    [languages],
  );

  return (
    <Select
      {...props}
      options={options}
      value={value}
      onChange={(event) => { onChange(event.target.value); }}
      aria-label={ariaLabel}
    />
  );
};
