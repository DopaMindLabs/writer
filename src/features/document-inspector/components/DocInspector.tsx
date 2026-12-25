import { useTranslation } from 'react-i18next';
import { ChevronRight } from '@dopamindlabs/writer-ui/icons';
import { useUI, type InspectorSection } from '@/core/state/ui';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { DocInspectorTabs } from './DocInspector/DocInspectorTabs';
import { OutlinePane } from './DocInspector/OutlinePane';
import { InfoPane } from './DocInspector/InfoPane';
import { HistoryPane } from './DocInspector/HistoryPane';
import { ActionsPane } from './DocInspector/ActionsPane';

const TABS: InspectorSection[] = ['outline', 'info', 'history', 'actions'];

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
  const setInspectorMode = useUI((s) => s.setInspectorMode);
  const section = useUI((s) => s.inspectorSection);
  const setSection = useUI((s) => s.setInspectorSection);

  const tabs = hideHistory ? TABS.filter((id) => id !== 'history') : TABS;
  const activeSection =
    hideHistory && section === 'history' ? 'outline' : section;

  return (
    <aside
      data-testid="doc-inspector"
      className={cn(
        'relative hidden w-72 shrink-0 flex-col border-l border-rule bg-paper-2 md:flex',
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-rule px-4 py-3">
        <span
          data-testid="doc-inspector-name"
          className={cn(eyebrowRecipe({ size: 9 }), 'flex-1 truncate')}
        >
          {docName || '—'}
        </span>
        <IconButton
          data-testid="doc-inspector-collapse"
          icon={ChevronRight}
          label={t('inspector.collapse')}
          onClick={() => { setInspectorMode('icons'); }}
          className="hidden h-5 w-5 md:inline-flex"
        />
      </div>

      <DocInspectorTabs
        tabs={tabs}
        section={activeSection}
        setSection={setSection}
      />

      <div
        data-testid={`doc-inspector-pane-${activeSection}`}
        className="flex-1 overflow-auto"
      >
        {activeSection === 'outline' && <OutlinePane docId={docId} />}
        {activeSection === 'info' && (
          <InfoPane docId={docId} readOnly={readOnly} />
        )}
        {activeSection === 'history' && <HistoryPane docId={docId} />}
        {activeSection === 'actions' && <ActionsPane />}
      </div>
    </aside>
  );
};
