import type { LucideIcon } from '@/components/libs/icons';
import { sheetRow } from '@/components/ui/SheetRow.recipe';

interface DocMenuRowProps {
  icon: LucideIcon;
  label: string;
  detail?: string;
  onClick: () => void;
  'data-testid': string;
}

export const DocMenuRow = ({
  icon: Icon,
  label,
  detail,
  onClick,
  'data-testid': testId,
}: DocMenuRowProps) => (
  <li className="[&:last-child>button]:border-b-0">
    <button type="button" data-testid={testId} onClick={onClick} className={sheetRow}>
      <Icon aria-hidden strokeWidth={1.75} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {detail !== undefined && (
        <span className="shrink-0 text-[14px] text-ink-3">{detail}</span>
      )}
    </button>
  </li>
);
