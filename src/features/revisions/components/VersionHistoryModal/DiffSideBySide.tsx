import { useTranslation } from 'react-i18next';
import { computeSideBySideDiff } from '@/features/revisions/services';
import type { DiffTextProps } from './VersionHistoryModal.types';
import { DiffRow } from '@dopamindlabs/writer-ui/DiffRow';

export const DiffSideBySide = ({ oldText, newText }: DiffTextProps) => {
  const { t } = useTranslation('chrome');
  const rows = computeSideBySideDiff(oldText, newText);
  const changed = rows.some((r) => r.kind !== 'equal');
  if (!changed) {
    return (
      <p className="font-serif text-[13px] italic text-ink-3">
        {t('versionModal.identical')}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-px bg-rule font-serif text-[12px] leading-relaxed">
      {rows.map((row, i) => (
        <DiffRow key={i} row={row} />
      ))}
    </div>
  );
};
