import { cn } from '@/lib/utils';
import { SectionLabel } from '@/components/ui/SectionLabel';

export interface NavTabDef {
  id: string;
  label: string;
}

export interface NavTabGroup {
  label: string;
  tabs: NavTabDef[];
}

interface NavTabsProps {
  groups: NavTabGroup[];
  active: string;
  onSelect: (id: string) => void;
  label?: string;
}

const TabButton = ({
  tab,
  active,
  onSelect,
  testId,
}: {
  tab: NavTabDef;
  active: boolean;
  onSelect: (id: string) => void;
  testId?: string;
}) => {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={() => { onSelect(tab.id); }}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center whitespace-nowrap border-l-2 px-6 py-1.5 text-left text-[13px] transition-colors',
        active
          ? 'border-ink bg-paper font-medium text-ink'
          : 'border-transparent text-ink-2 hover:bg-paper hover:text-ink',
      )}
    >
      {tab.label}
    </button>
  );
};

export const NavTabs = ({ groups, active, onSelect, label = 'Settings sections' }: NavTabsProps) => {
  return (
    <nav
      data-testid="settings-tabs"
      aria-label={label}
      className="contents"
    >
      <div
        data-testid="settings-tabs-desktop"
        className="-ml-px flex-1 overflow-auto pb-3 pt-1.5"
      >
        {groups.map((g, gi) => (
          <div key={gi} className="mb-1.5 last:mb-0">
            <SectionLabel
              size={9}
              tone="ink3"
              data-testid={`settings-tabs-group-${String(gi)}`}
              className="px-6 pb-1 pt-2.5"
            >
              {g.label}
            </SectionLabel>
            <ul>
              {g.tabs.map((tab) => (
                <li key={tab.id}>
                  <TabButton
                    tab={tab}
                    active={tab.id === active}
                    onSelect={onSelect}
                    testId={`settings-tab-${tab.id}`}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
};
