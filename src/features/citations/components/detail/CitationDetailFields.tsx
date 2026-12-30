import { cn } from '@dopamindlabs/writer-ui/cn';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { CopyTagButton } from '@/features/citations/components/list/CopyTagButton';

interface CitationDetailFieldsProps {
  citation: Citation;
  detailTestId: string;
  labelCls: string;
  valueCls: string;
}

export const CitationDetailFields = ({
  citation,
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
          <CopyTagButton value={citation.key} testId={`${detailTestId}-copy`} />
        </span>
        <span
          className={cn(valueCls, 'font-mono break-all')}
          data-testid={`${detailTestId}-tag`}
        >
          {citation.key}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.authorsLabel')}</span>
        <span
          className={cn(valueCls, 'font-serif italic')}
          data-testid={`${detailTestId}-authors`}
        >
          {citation.authors === '(unknown)' ? t('citations.unknownAuthor') : citation.authors}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.yearLabel')}</span>
        <span
          className={valueCls}
          data-testid={`${detailTestId}-year`}
        >
          {citation.year > 0 ? citation.year : '—'}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.typeLabel')}</span>
        <span
          className={valueCls}
          data-testid={`${detailTestId}-type`}
        >
          {t(`citations.types.${citation.type}`)}
        </span>
      </div>
    </div>
  );
};
