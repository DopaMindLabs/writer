import { type OutlineEntry } from '@/features/document-inspector/utils/outline';
import { cn } from '@dopamindlabs/writer-ui/cn';

const outlineIndent = (level: number): string => {
  if (level <= 1) return 'pl-0';
  if (level === 2) return 'pl-3.5';
  if (level === 3) return 'pl-7';
  return 'pl-[42px]';
};

export const OutlineRow = ({ entry }: { entry: OutlineEntry }) => (
  <li
    data-testid="outline-row"
    data-level={entry.level}
    className={cn('flex items-baseline gap-2 py-1.5', outlineIndent(entry.level))}
  >
    <span className="w-5 shrink-0 font-mono text-[8px] tracking-wider text-ink-3">
      {`H${String(entry.level)}`}
    </span>
    <span className="flex-1 font-serif text-[13px] text-ink-2">{entry.text}</span>
  </li>
);
