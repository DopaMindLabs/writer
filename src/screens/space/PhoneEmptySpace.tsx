import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { EmptyScreen } from '@/components/ui/EmptyScreen';
import { useSections } from '@/hooks/useDocuments';
import { createDoc } from '@/lib/docs/docRepository';
import { routes } from '@/lib/routes';

/** A phone has no sidebar in view to pick from, so it offers the document itself. */
export const PhoneEmptySpace = ({ spaceId }: { spaceId: string }) => {
  const { t } = useTranslation(['screens', 'common']);
  const navigate = useNavigate();
  const sections = useSections(spaceId);
  const section = sections?.find((s) => s.parentSectionId === null) ?? sections?.[0];
  const create = async () => {
    if (!section) return;
    const doc = await createDoc({ spaceId, sectionId: section.id, name: t('untitled', { ns: 'common' }) });
    void navigate(routes.docWrite(spaceId, doc.id));
  };
  return (
    <EmptyScreen title={t('write.empty.title')} body={t('write.empty.body')}>
      {section && (
        <Button className="w-full" onClick={() => { void create(); }} data-testid="empty-new-document">
          {t('write.empty.newDocument')}
        </Button>
      )}
    </EmptyScreen>
  );
};
