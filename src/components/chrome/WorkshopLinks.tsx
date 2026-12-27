import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { InlineBanner } from '@/components/ui/InlineBanner';
import type { WriterNotebookSummary } from '@/hooks/useWriterNotebooks';
import { routes } from '@/lib/routes';
import { openFirstNotebook } from '@/lib/writerNotebookIntegration/defaultNotebook';
import { WriterNotebookLink } from './Sidebar/WriterNotebookLink';
import { BrainSpaceLink } from './Sidebar/BrainSpaceLink';
import { MediaLibraryLink } from './MediaLibraryLink';

interface WorkshopLinksProps {
  spaceId: string;
  onBrainSpace: boolean;
  onMediaLibrary: boolean;
  notesCount: number;
  notebooks?: readonly WriterNotebookSummary[];
  activeNotebookId?: string | null;
}

const FirstNotebook = ({ spaceId }: { spaceId: string }) => {
  const { t } = useTranslation('chrome');
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const open = () => {
    setFailed(false);
    void openFirstNotebook(spaceId)
      .then(({ id }) => navigate(routes.writerNotebook(spaceId, id)))
      .catch(() => { setFailed(true); });
  };
  return (
    <>
      <Button kind="bare" size="none" onClick={open}
        className="-ml-px flex w-full justify-start border-l-2 border-transparent py-1.5 pl-5 text-[13px] font-normal text-ink-2 hover:bg-paper">
        {t('sidebar.defaultNotebook')}
      </Button>
      {failed && <InlineBanner role="alert" kind="error">{t('sidebar.notebookCreateError')}</InlineBanner>}
    </>
  );
};

export const WorkshopLinks = ({
  spaceId,
  onBrainSpace,
  onMediaLibrary,
  notesCount,
  notebooks,
  activeNotebookId,
}: WorkshopLinksProps) => (
  <>
    <BrainSpaceLink spaceId={spaceId} active={onBrainSpace} count={notesCount} />
    <MediaLibraryLink spaceId={spaceId} active={onMediaLibrary} />
    {notebooks?.length === 0 && <FirstNotebook key={spaceId} spaceId={spaceId} />}
    {notebooks?.map(({ notebook, pageCount }) => (
      <WriterNotebookLink
        key={notebook.id}
        notebook={notebook}
        pageCount={pageCount}
        active={notebook.id === activeNotebookId}
      />
    ))}
  </>
);
