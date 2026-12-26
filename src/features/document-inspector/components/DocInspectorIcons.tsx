import { useTranslation } from 'react-i18next';
import { InspectorRail } from '@dopamindlabs/writer-ui/InspectorRail';
import { useInspectorSections } from './useInspectorSections';

export const DocInspectorIcons = ({ hideHistory = false }: { hideHistory?: boolean }) => {
  const { t } = useTranslation('chrome');
  const { items, active, setSection, setMode } = useInspectorSections(hideHistory);

  return (
    <InspectorRail
      testId="doc-inspector-icons"
      active={active}
      items={items}
      onSelect={(id) => {
        setSection(id);
        setMode('expanded');
      }}
      expandLabel={t('inspector.expand')}
      collapseLabel={t('inspector.collapse')}
      onExpand={() => { setMode('expanded'); }}
      onCollapse={() => { setMode('none'); }}
    />
  );
};
