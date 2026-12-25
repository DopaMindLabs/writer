import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDocument } from '@/features/documents/queries';
import { lexicalJsonToOutline } from '@/features/document-inspector/utils/outline';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { OutlineRow } from './OutlineRow';

export const OutlinePane = ({ docId }: { docId: string }) => {
  const { t } = useTranslation('chrome');
  const doc = useDocument(docId);
  const body = doc?.body;
  const entries = useMemo(
    () => (body ? lexicalJsonToOutline(body) : []),
    [body],
  );
  return (
    <div className="px-4 py-3.5">
      <Eyebrow size={9} tone="ink2" className="mb-2">
        {t('inspector.outline.title')} ·{' '}
        {t('inspector.outline.sectionSummary', { count: entries.length })}
      </Eyebrow>
      {entries.length === 0 ? (
        <p
          data-testid="outline-empty"
          className="font-serif text-[12px] italic text-ink-3"
        >
          {t('inspector.outline.empty')}
        </p>
      ) : (
        <ul aria-label={t('inspector.outline.title')}>
          {entries.map((entry, i) => (
            <OutlineRow key={i} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
};
