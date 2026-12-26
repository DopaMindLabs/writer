import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import type { PaperController } from '@dopamindlabs/writer-paper';
import { cn } from '@/lib/utils';
import { InkTools } from './InkTools';
import { InkZoom } from './InkZoom';
import { InkSelection } from './InkSelection';

interface OverlayProps {
  api: PaperController;
  pen: boolean;
  tablet: boolean;
  compact?: boolean;
}

export const InkOverlay = ({ api, pen, tablet, compact }: OverlayProps) => {
  const { t } = useTranslation('screens');
  const state = useSyncExternalStore((fn) => api.on('state', fn), () => api.getState());
  return (
    <>
      {pen && state.palmRejection && <span role="status" className="sr-only">{t('ink.penDown')}</span>}
      {state.selection.length > 0 && <InkSelection api={api} ids={state.selection} />}
      {!state.readOnly && <div className={cn(
        'paper-tools absolute flex max-w-[98%] overflow-x-auto',
        tablet ? 'bottom-6' : 'bottom-4',
        compact && !tablet ? 'left-4' : 'left-1/2 -translate-x-1/2',
      )}>
        <InkTools api={api} touch={tablet} />
      </div>}
      {(!tablet || state.readOnly) && <InkZoom api={api} />}
    </>
  );
};
