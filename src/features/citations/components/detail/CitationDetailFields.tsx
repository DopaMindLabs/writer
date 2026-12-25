import { cn } from '@dopamindlabs/writer-ui/cn';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { TYPE_LABELS } from '@/features/citations/components/citationTypes';
import { CopyTagButton } from '@/features/citations/components/list/CopyTagButton';

interface CitationDetailFieldsProps {
  citation: Citation;
  detailTestId: string;
  labelCls: string;
  valueCls: string;
}

export const CitationDetailFields = ({
  citation: c,
  detailTestId,
  labelCls,
  valueCls,
}: CitationDetailFieldsProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="grid gap-3 md:grid-cols-[7rem_1fr_5rem_7rem]">
      <div className="flex flex-col gap-1">
        <span className={cn(labelCls, 'flex items-center gap-1.5')}>
          {t('citations.edit.tagLabel')}
          <CopyTagButton value={c.key} testId={`${detailTestId}-copy`} />
        </span>
        <span
          className={cn(valueCls, 'font-mono break-all')}
          data-testid={`${detailTestId}-tag`}
        >
          {c.key}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.authorsLabel')}</span>
        <span
          className={cn(valueCls, 'font-serif italic')}
          data-testid={`${detailTestId}-authors`}
        >
          {c.authors === '(unknown)' ? t('citations.unknownAuthor') : c.authors}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.yearLabel')}</span>
        <span
          className={valueCls}
          data-testid={`${detailTestId}-year`}
        >
          {c.year > 0 ? c.year : '—'}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.typeLabel')}</span>
        <span
          className={valueCls}
          data-testid={`${detailTestId}-type`}
        >
          {TYPE_LABELS[c.type]}
        </span>
      </div>
    </div>
  );
};
