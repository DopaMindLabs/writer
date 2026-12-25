import { useState } from 'react';
import { createPortal } from 'react-dom';
import { NotebookPageMenu } from '@/components/writer-notebook/NotebookPageMenu';
import { useTranslation } from 'react-i18next';
import type { WriterNotebookAsset } from '@/db/schema';
import type { WriterInkPage } from '@/lib/writerNotebookIntegration/inkStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { InlineBanner } from '@/components/ui/InlineBanner';
import type { InkPageMenuProps } from './InkPageMenu';
import { InkChrome } from './InkChrome';
import { InkOverlay } from './InkOverlay';
import { useInkSession } from './useInkSession';
import { useInkFiles } from './useInkFiles';

interface InkProps {
  page: WriterInkPage;
  assets: readonly WriterNotebookAsset[];
  actions?: InkPageMenuProps['actions'];
  statusSlot?: HTMLElement | null;
  toolSlot: HTMLElement | null;
  compact?: boolean;
}

const recoveryMenu = ({ actions, toolSlot }: Pick<InkProps, 'actions' | 'toolSlot'>) =>
  actions && toolSlot && createPortal(<NotebookPageMenu
    folders={actions.folders} canMoveEarlier={actions.canMoveEarlier} canMoveLater={actions.canMoveLater}
    onMoveEarlier={actions.moveEarlier} onMoveLater={actions.moveLater} onDelete={actions.deletePage} />, toolSlot);

export const NotebookInkPage = ({ page, assets, actions, statusSlot, toolSlot, compact = false }: InkProps) => {
  const { t } = useTranslation('screens');
  const session = useInkSession(page, assets);
  const { api, status, queue, failed, blocked } = session;
  const files = useInkFiles(session);
  const [pen, setPen] = useState(false);
  const tablet = useMediaQuery('(pointer: coarse), (max-width: 899px)');
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      {api && <InkChrome api={api} status={status} actions={actions} statusSlot={statusSlot}
        toolSlot={toolSlot} {...files} />}
      {status === 'failed' && <InlineBanner role="alert" kind="error" className="paper-save-error" title={t('ink.failed')}
        action={t('ink.tryAgain')} onAction={queue.retry}>{t('ink.failedHint')}</InlineBanner>}
      {blocked && <ConfirmDialog open title={t('ink.discardTitle')} description={t('ink.discardHint')}
        onOpenChange={(open) => { if (!open) blocked.reset(); }} confirmKind="dangerous"
        confirmLabel={t('ink.discard')} cancelLabel={t('ink.stay')} onConfirm={blocked.proceed} />}
      {files.error && <InlineBanner role="alert" kind="error" dismissible onDismiss={files.clear}>{files.error}</InlineBanner>}
      {failed && <InlineBanner role="alert" kind="error">{t('ink.unavailable')}</InlineBanner>}
      {failed && !api && recoveryMenu({ actions, toolSlot })}
      <div className="paper-canvas relative min-h-0 flex-1 overflow-hidden">
        <div ref={session.node} className="absolute inset-0" onPointerDownCapture={(e) => { if (e.pointerType === 'pen') setPen(true); }}
          onPointerUpCapture={(e) => { if (e.pointerType === 'pen') setPen(false); }}
          onPointerCancelCapture={(e) => { if (e.pointerType === 'pen') setPen(false); }}
          onLostPointerCapture={() => { setPen(false); }} />
        {api && <InkOverlay api={api} pen={pen} compact={compact} tablet={tablet} />}
      </div>
    </div>
  );
};
