import { useDeferredMenuAction } from '@/components/chrome/useDeferredMenuAction';
import { FolderDestinations } from '@/components/writer-notebook/folders/FolderDestinations';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MoreHorizontal, X } from '@/components/libs/icons';
import { Icon, IconButton } from '@/components/ui/icon';
import { FileInputTrigger } from '@/components/ui/FileInputTrigger';
import { InkGuidePanel } from './InkGuides';
import { Popover, PopoverAnchor } from '@/components/ui/popover';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { PaperController, PaperDocument } from '@dopamindlabs/writer-paper';
import { importInk } from '@/lib/writerNotebookIntegration/inkDocument';

export interface InkPageMenuProps {
  api: PaperController;
  actions?: {
    folders?: NotebookFolders;
    canMoveEarlier: boolean; canMoveLater: boolean;
    moveEarlier: () => void; moveLater: () => void; deletePage: () => void;
  };
  saveCopy: (format: 'json' | 'svg' | 'png') => void;
  replace: (doc: PaperDocument) => void;
  onInvalid: () => void;
}

export const InkPageMenu = ({ api, actions, saveCopy, replace, onInvalid }: InkPageMenuProps) => {
  const { t } = useTranslation('screens');
  const deferred = useDeferredMenuAction();
  const trigger = useRef<HTMLButtonElement>(null);
  const [guides, setGuides] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [replacement, setReplacement] = useState<PaperDocument>();
  const locked = api.getState().readOnly;
  const pick = ([file]: File[]) => {
    void importInk(file).then(setReplacement).catch(onInvalid);
  };
  return (
    <Popover open={guides} onOpenChange={setGuides}>
      <FileInputTrigger accept=".json,application/json" onPick={pick} data-testid="ink-import">
        {(open) => (
          <DropdownMenu>
            <PopoverAnchor asChild>
              <DropdownMenuTrigger asChild>
                <IconButton ref={trigger} icon={MoreHorizontal} label={t('notebook.pageActions')} />
              </DropdownMenuTrigger>
            </PopoverAnchor>
            <DropdownMenuContent onCloseAutoFocus={deferred.onCloseIfPending} align="end" className="notebook-actions w-[min(260px,95vw)]">
              {!locked && actions && <>
                <DropdownMenuItem disabled={!actions.canMoveEarlier} onSelect={actions.moveEarlier}>{t('notebook.moveEarlier')}</DropdownMenuItem>
                <DropdownMenuItem disabled={!actions.canMoveLater} onSelect={actions.moveLater}>{t('notebook.moveLater')}</DropdownMenuItem>
                {actions.folders && <FolderDestinations move defer={deferred.defer} folders={actions.folders} />}
                <DropdownMenuSeparator />
              </>}
              {!locked && <DropdownMenuItem aria-haspopup="dialog" onSelect={() => { deferred.defer(() => { setGuides(true); }); }}>{t('ink.guidesAndInput')}</DropdownMenuItem>}
              <DropdownMenuItem onSelect={() => { api.setReadOnly(!locked); }}>{locked ? t('ink.edit') : t('ink.readOnly')}</DropdownMenuItem>
              {(['png', 'svg', 'json'] as const).map((format) => (
                <DropdownMenuItem key={format} onSelect={() => { saveCopy(format); }}>{t(`ink.${format}`)}</DropdownMenuItem>
              ))}
              {!locked && <DropdownMenuItem onSelect={open}>{t('ink.import')}</DropdownMenuItem>}
              {!locked && actions && <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => { setDeleting(true); }}><Icon icon={X} size="xs" />{t('notebook.deletePageMenu')}</DropdownMenuItem>
              </>}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </FileInputTrigger>
      <InkGuidePanel api={api} restoreFocus={() => { trigger.current?.focus(); }} />
      <ConfirmDialog open={deleting} onOpenChange={setDeleting} title={t('notebook.deletePageTitle')}
        description={t('notebook.deletePageDescription')} confirmLabel={t('notebook.deletePage')}
        cancelLabel={t('notebook.cancel')} confirmKind="dangerous" onConfirm={() => { actions?.deletePage(); }} />
      <ConfirmDialog open={!!replacement} onOpenChange={(open) => { if (!open) setReplacement(undefined); }}
        title={t('ink.replace')} description={t('ink.replaceHint')} confirmLabel={t('ink.confirm')}
        cancelLabel={t('notebook.cancel')} confirmKind="dangerous" onConfirm={() => { if (replacement && !locked) replace(replacement); }} />
    </Popover>
  );
};
