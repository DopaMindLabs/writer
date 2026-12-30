import { forwardRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { SidebarInput } from '@dopamindlabs/writer-ui/SidebarInput';

interface AddDocInputProps {
  sectionId: string;
  value: string;
  indented?: boolean;
  onChange: (value: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: () => void;
}

export const AddDocInput = forwardRef<HTMLInputElement, AddDocInputProps>(
  ({ sectionId, ...input }, ref) => {
    const { t } = useTranslation('chrome');
    return (
      <SidebarInput
        {...input}
        ref={ref}
        placeholder={t('sidebar.docNamePlaceholder')}
        label={t('sidebar.addDocInputAria')}
        testId={`sidebar-section-${sectionId}-add-input`}
      />
    );
  },
);
AddDocInput.displayName = 'AddDocInput';
