import { useTranslation } from 'react-i18next';
import { LanguagePicker as Picker, type LanguagePickerProps } from '@dopamindlabs/writer-ui/LanguagePicker';
import { supportedLngs } from '@/app/i18n/resources';

type Props = Omit<LanguagePickerProps, 'languages' | 'value' | 'onChange'>;

export const LanguagePicker = (props: Props) => {
  const { i18n } = useTranslation();
  return (
    <Picker
      {...props}
      languages={supportedLngs}
      value={i18n.language}
      onChange={(code) => { void i18n.changeLanguage(code); }}
    />
  );
};
