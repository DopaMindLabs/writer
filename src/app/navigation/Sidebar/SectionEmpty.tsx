import { SidebarEmpty } from '@dopamindlabs/writer-ui/SidebarEmpty';
import { useTranslation } from 'react-i18next';

export const SectionEmpty = ({
  sectionId,
  indented = false,
}: {
  sectionId: string;
  indented?: boolean;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <SidebarEmpty
      testId={`sidebar-section-${sectionId}-empty`}
      label={t('sidebar.empty')}
      indented={indented}
    />
  );
};
