import { ChevronRight } from '@/components/libs/icons';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import type { NavTabGroup } from './NavTabs';

interface PhoneNavListProps {
  groups: NavTabGroup[];
  onSelect: (id: string) => void;
  label: string;
}

/** Every section as a full-width row, where a sideways strip would hide most of them. */
export const PhoneNavList = ({ groups, onSelect, label }: PhoneNavListProps) => (
  <nav aria-label={label} data-testid="phone-nav-list" className="pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
    {groups.map((group) => (
      <section key={group.label}>
        <SectionLabel className="px-5 pb-2 pt-6">{group.label}</SectionLabel>
        <ul>
          {group.tabs.map((tab) => (
            <li key={tab.id}>
              <button
                type="button"
                data-testid={`phone-nav-${tab.id}`}
                onClick={() => { onSelect(tab.id); }}
                className={sheetRow}
              >
                <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                <ChevronRight aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </nav>
);
