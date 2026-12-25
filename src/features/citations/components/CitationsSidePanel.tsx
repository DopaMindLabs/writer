import { useTranslation } from 'react-i18next';
import { Maximize2, X } from '@dopamindlabs/writer-ui/icons';
import { useNavigate } from 'react-router-dom';
import { useUI } from '@/core/state/ui';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { CitationsPane } from './CitationsPane';
import { routes } from '@/app/routes/routes';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

interface CitationsSidePanelProps {
  spaceId: string;
}

export const CitationsSidePanel = ({ spaceId }: CitationsSidePanelProps) => {
  const { t } = useTranslation('screens');
  const open = useUI((s) => s.citationsDrawerOpen);
  const close = useUI((s) => s.closeCitationsDrawer);
  const space = useSpace(spaceId);
  const navigate = useNavigate();

  if (!open) return null;

  const openCitationsScreen = () => {
    close();
    void navigate(routes.citations(spaceId));
  };

  return (
    <aside
      aria-label={t('citations.title')}
      className="fixed inset-0 z-40 flex h-full w-full flex-col bg-paper animate-in slide-in-from-right duration-200 md:static md:inset-auto md:z-auto md:max-w-[32rem] md:shrink-0 md:border-l md:border-rule"
    >
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-rule px-2">
        <Eyebrow asChild>
          <span className="px-2">{t('citations.title')}</span>
        </Eyebrow>
        <div className="flex items-center">
          <IconButton
            icon={Maximize2}
            iconSize="md"
            label={t('citationsDrawer.expand')}
            onClick={openCitationsScreen}
          />
          <IconButton
            icon={X}
            iconSize="md"
            label={t('citationsDrawer.close')}
            onClick={close}
          />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <CitationsPane
          spaceId={spaceId}
          spaceName={space?.name}
          density="compact"
        />
      </div>
    </aside>
  );
};
