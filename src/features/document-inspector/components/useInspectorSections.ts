import { useTranslation } from 'react-i18next';
import { INSPECTOR_SECTIONS, useUI } from '@/core/state/ui';

export const useInspectorSections = (hideHistory: boolean) => {
  const { t } = useTranslation('chrome');
  const section = useUI((state) => state.inspectorSection);
  const setSection = useUI((state) => state.setInspectorSection);
  const setMode = useUI((state) => state.setInspectorMode);
  const visible = hideHistory
    ? INSPECTOR_SECTIONS.filter((id) => id !== 'history')
    : INSPECTOR_SECTIONS;

  return {
    items: visible.map((id) => ({ id, label: t(`inspector.tabs.${id}`) })),
    active: hideHistory && section === 'history' ? 'outline' : section,
    setSection,
    setMode,
  };
};
