import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Columns2, Folder, History, Info, List, Pencil, Save, Trash2 } from '@/components/libs/icons';
import { getTemplate } from '@/data/templates';
import type { Doc } from '@/db/schema';
import { useSpace } from '@/hooks/useSpaces';
import { useUI, type InspectorSection } from '@/store/ui';
import { routes } from '@/lib/routes';
import { DocMenuRow } from './DocMenuRow';
import type { DocMenuView } from './MobileDocMenu.types';

interface DocMenuListProps {
  doc: Doc;
  onView: (view: DocMenuView) => void;
  onClose: () => void;
  onDelete: () => void;
}

export const DocMenuList = ({ doc, onView, onClose, onDelete }: DocMenuListProps) => {
  const { t } = useTranslation('chrome');
  const navigate = useNavigate();
  const space = useSpace(doc.spaceId);
  const setInspectorSection = useUI((s) => s.setInspectorSection);
  const setInspectorOpen = useUI((s) => s.setMobileInspectorOpen);
  const setHistoryOpen = useUI((s) => s.setVersionModalOpen);
  const setSaveOpen = useUI((s) => s.setSaveVersionOpen);
  // A locked template keeps its seeded shape, so its documents cannot move.
  const canMove = Boolean(space?.template && getTemplate(space.template)?.allowConfiguration);

  const leaveFor = (run: () => void) => () => {
    onClose();
    run();
  };
  const inspect = (section: InspectorSection) =>
    leaveFor(() => {
      setInspectorSection(section);
      setInspectorOpen(true);
    });

  return (
    <ul>
      <DocMenuRow
        icon={Info}
        label={t('docMenu.info')}
        detail={t('docMenu.words', { count: doc.meta.wordCount })}
        onClick={inspect('info')}
        data-testid="doc-menu-info"
      />
      <DocMenuRow icon={List} label={t('docMenu.outline')} onClick={inspect('outline')} data-testid="doc-menu-outline" />
      <DocMenuRow icon={Columns2} label={t('docMenu.split')} onClick={leaveFor(() => { void navigate(routes.docSplit(doc.spaceId, doc.id)); })} data-testid="doc-menu-split" />
      <DocMenuRow icon={History} label={t('docMenu.history')} onClick={leaveFor(() => { setHistoryOpen(true); })} data-testid="doc-menu-history" />
      <DocMenuRow icon={Save} label={t('docMenu.save')} onClick={leaveFor(() => { setSaveOpen(true); })} data-testid="doc-menu-save" />
      <DocMenuRow icon={Pencil} label={t('docMenu.rename')} onClick={() => { onView('rename'); }} data-testid="doc-menu-rename" />
      {canMove && (
        <DocMenuRow icon={Folder} label={t('docMenu.move')} onClick={() => { onView('move'); }} data-testid="doc-menu-move" />
      )}
      <DocMenuRow icon={Trash2} label={t('docMenu.delete')} onClick={leaveFor(onDelete)} data-testid="doc-menu-delete" />
    </ul>
  );
};
