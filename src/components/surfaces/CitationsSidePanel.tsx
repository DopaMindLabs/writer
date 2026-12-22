import { useTranslation } from 'react-i18next';
import { Maximize2, X } from '@/components/libs/icons';
import { useNavigate } from 'react-router-dom';
import { useUI } from '@/store/ui';
import { useSpace } from '@/hooks/useSpaces';
import { IconButton } from '@/components/ui/icon';
import { CitationsPane } from './CitationsPane';
import { routes } from '@/lib/routes';
import { Eyebrow } from '@/components/ui/Eyebrow';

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
      className="fixed inset-0 z-40 flex h-full w-full flex-col bg-paper animate-in slide-in-from-right duration-200 max-md:pb-[max(env(safe-area-inset-bottom),var(--keyboard-inset))] md:static md:inset-auto md:z-auto md:max-w-[32rem] md:shrink-0 md:border-l md:border-rule"
    >
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-rule px-2 max-md:h-[calc(3.25rem+env(safe-area-inset-top))] max-md:pl-3 max-md:pr-1 max-md:pt-[env(safe-area-inset-top)]">
        <Eyebrow asChild>
          <span className="px-2 max-md:font-serif max-md:text-[17px] max-md:font-medium max-md:text-ink">{t('citations.title')}</span>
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
