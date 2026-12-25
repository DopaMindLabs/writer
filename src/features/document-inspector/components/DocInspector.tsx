import { useTranslation } from 'react-i18next';
import { InspectorPanel } from '@dopamindlabs/writer-ui/InspectorRail';
import { useInspectorSections } from './useInspectorSections';
import { OutlinePane } from './DocInspector/OutlinePane';
import { InfoPane } from './DocInspector/InfoPane';
import { HistoryPane } from './DocInspector/HistoryPane';
import { ActionsPane } from './DocInspector/ActionsPane';

interface DocInspectorProps {
  docName: string;
  docId: string;
  hideHistory?: boolean;
  readOnly?: boolean;
  className?: string;
}

export const DocInspector = ({
  docName,
  docId,
  hideHistory = false,
  readOnly = false,
  className,
}: DocInspectorProps) => {
  const { t } = useTranslation('chrome');
  const { items, active, setSection, setMode } = useInspectorSections(hideHistory);

  return (
    <InspectorPanel
      testId="doc-inspector"
      title={docName || '—'}
      className={className}
      items={items}
      active={active}
      onSelect={setSection}
      collapseLabel={t('inspector.collapse')}
      onCollapse={() => { setMode('icons'); }}
    >
      {active === 'outline' && <OutlinePane docId={docId} />}
      {active === 'info' && <InfoPane docId={docId} readOnly={readOnly} />}
      {active === 'history' && <HistoryPane docId={docId} />}
      {active === 'actions' && <ActionsPane />}
    </InspectorPanel>
  );
};
