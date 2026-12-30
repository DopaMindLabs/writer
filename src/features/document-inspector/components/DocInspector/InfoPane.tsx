import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { formatRevisionAge } from '@/features/revisions';
import { useDocument, useSections } from '@/features/documents/queries';
import {
  useEffectiveInspectorConfig,
} from '@/features/document-inspector/hooks/useEffectiveInspectorConfig';
import { countCharacters, countWords, lexicalJsonToPlainText } from '@/features/revisions/services';
import { EditorTypographyControl } from '@/features/document-inspector/components/EditorTypographyControl';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { MetaRow } from '@dopamindlabs/writer-ui/MetaRow';
import { InfoFields } from './InfoFields';

const isOver = (count: number, limit: number | undefined): boolean =>
  limit !== undefined && limit > 0 && count > limit;

const formatCount = (count: number, limit: number | undefined): string =>
  limit !== undefined && limit > 0
    ? `${count.toLocaleString()} / ${limit.toLocaleString()}`
    : count.toLocaleString();

export const InfoPane = ({ docId, readOnly }: { docId: string; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const doc = useDocument(docId);
  const sections = useSections(doc?.spaceId);
  const inspector = useEffectiveInspectorConfig(doc?.spaceId);
  const body = doc?.body;
  const text = useMemo(
    () => (body ? lexicalJsonToPlainText(body) : ''),
    [body],
  );

  const words = useMemo(() => countWords(text), [text]);
  const chars = useMemo(() => countCharacters(text), [text]);

  if (!doc) {
    return <div data-testid="doc-inspector-info" className="px-4 py-3.5" />;
  }

  const { wordLimit, charLimit } = doc.meta;
  const sectionName =
    sections?.find((s) => s.id === doc.sectionId)?.label ?? '—';
  const eff = inspector.effective;

  const displayWordLimit = eff.wordLimit ? wordLimit : undefined;
  const displayCharLimit = eff.charLimit ? charLimit : undefined;

  return (
    <div data-testid="doc-inspector-info" className="px-4 py-3.5">
      <Eyebrow className="mb-2.5">
        {t('inspector.info.title')}
      </Eyebrow>
      <MetaRow
        testId="inspector-row-words"
        label={t('inspector.info.words')}
        value={formatCount(words, displayWordLimit)}
        warning={isOver(words, displayWordLimit)}
      />
      <MetaRow
        testId="inspector-row-characters"
        label={t('inspector.info.characters')}
        value={formatCount(chars, displayCharLimit)}
        warning={isOver(chars, displayCharLimit)}
      />
      <MetaRow
        testId="inspector-row-updated"
        label={t('inspector.info.updated')}
        value={formatRevisionAge(doc.updatedAt, t)}
      />
      <MetaRow
        testId="inspector-row-section"
        label={t('inspector.info.section')}
        value={sectionName}
      />
      <InfoFields doc={doc} eff={eff} readOnly={readOnly} />
      <EditorTypographyControl doc={doc} readOnly={readOnly} />
    </div>
  );
};
