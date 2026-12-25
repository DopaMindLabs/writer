import { cn } from '@dopamindlabs/writer-ui/cn';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { EDIT_LABEL_CLS, EDIT_INPUT_CLS } from './editStyles';

interface EditTextFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  testId: string;
  mono?: boolean;
  numeric?: boolean;
  autoFocus?: boolean;
}

export const EditTextField = ({
  label,
  value,
  onChange,
  testId,
  mono = false,
  numeric = false,
  autoFocus = false,
}: EditTextFieldProps) => {
  return (
    <Label tone="ink3" weight="regular" className={EDIT_LABEL_CLS}>
      {label}
      <input
        type="text"
        inputMode={numeric ? 'numeric' : undefined}
        pattern={numeric ? '[0-9]*' : undefined}
        value={value}
        onChange={(e) => { onChange(e.target.value); }}
        className={cn(EDIT_INPUT_CLS, mono && 'font-mono')}
        autoFocus={autoFocus}
        aria-label={label}
        data-testid={testId}
      />
    </Label>
  );
};
