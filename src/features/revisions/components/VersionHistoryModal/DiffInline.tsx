import { useTranslation } from 'react-i18next';
import { computeInlineDiff } from '@/features/revisions/services';
import { cn } from '@dopamindlabs/writer-ui/cn';
import type { DiffTextProps } from './VersionHistoryModal.types';

export const DiffInline = ({ oldText, newText }: DiffTextProps) => {
  const { t } = useTranslation('chrome');
  const segments = computeInlineDiff(oldText, newText);
  const changed = segments.some((s) => s.op !== 'equal');
  if (!changed) {
    return (
      <p className="font-serif text-[13px] italic text-ink-3">
        {t('versionModal.identical')}
      </p>
    );
  }
  return (
    <p className="whitespace-pre-wrap font-serif text-[13px] leading-relaxed text-ink">
      {segments.map((seg, i) => (
        <span
          key={i}
          className={cn(
            seg.op === 'added' && 'bg-success-bg text-success',
            seg.op === 'removed' && 'bg-danger-bg text-danger line-through',
          )}
        >
          {seg.value}
        </span>
      ))}
    </p>
  );
};
