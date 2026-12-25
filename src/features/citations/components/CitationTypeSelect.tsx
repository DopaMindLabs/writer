import { useTranslation } from 'react-i18next';
import { NativeSelect } from '@dopamindlabs/writer-ui/Select';
import type { Citation } from '@/core/database/schema';
import { CITATION_TYPES, isCitationType } from './citationTypes';

interface CitationTypeSelectProps {
  label: string;
  value?: Citation['type'] | '';
  placeholder?: string;
  onChange?: (type: Citation['type']) => void;
  testId?: string;
}

export const CitationTypeSelect = ({
  label, value, placeholder, onChange, testId,
}: CitationTypeSelectProps) => {
  const { t } = useTranslation('screens');
  const options = CITATION_TYPES.map((type) => ({
    value: type,
    label: t(`citations.types.${type}`),
  }));

  return (
    <NativeSelect
      variant={placeholder ? 'compact' : 'edit'}
      options={options}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      data-testid={testId}
      onValueChange={(type) => { if (isCitationType(type)) onChange?.(type); }}
    />
  );
};
