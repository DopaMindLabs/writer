import { useTranslation } from 'react-i18next';
import { type InspectorSection } from '@/core/state/ui';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface DocInspectorTabsProps {
  tabs: InspectorSection[];
  section: InspectorSection;
  setSection: (id: InspectorSection) => void;
}

export const DocInspectorTabs = ({
  tabs,
  section,
  setSection,
}: DocInspectorTabsProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div className="flex border-b border-rule">
      {tabs.map((id) => {
        const on = section === id;
        return (
          <button
            key={id}
            data-testid={`doc-inspector-tab-${id}`}
            type="button"
            onClick={() => { setSection(id); }}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex-1 border-b-2 px-1.5 py-2 text-center font-mono text-[9px] tracking-wider transition-colors',
              on
                ? 'border-ink text-ink'
                : 'border-transparent text-ink-3 hover:text-ink-2',
            )}
          >
            {t(`inspector.tabs.${id}`)}
          </button>
        );
      })}
    </div>
  );
};
