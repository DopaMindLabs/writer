import { useTranslation } from 'react-i18next';
import { SidebarInput } from '@dopamindlabs/writer-ui/SidebarInput';
import { SidebarAddButton } from '@dopamindlabs/writer-ui/SidebarAddButton';
import type { AddSectionController } from './Sidebar.types';

export const AddSectionRow = ({ add }: { add: AddSectionController }) => {
  const { t } = useTranslation('chrome');
  if (add.adding) {
    return (
      <SidebarInput
        ref={add.inputRef}
        rowTestId="sidebar-add-section-row"
        testId="sidebar-add-section-input"
        value={add.value}
        onChange={add.onChange}
        onKeyDown={add.onKeyDown}
        onBlur={add.onBlur}
        placeholder={t('sidebar.sectionNamePlaceholder')}
        label={t('sidebar.addSectionAria')}
      />
    );
  }
  return (
    <SidebarAddButton
      testId="sidebar-add-section"
      onClick={add.onStart}
      ariaLabel={t('sidebar.addSectionAria')}
      label={t('sidebar.addSection')}
    />
  );
};
