import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import type { Citation } from '@/core/database/schema';
import { BulkBar } from './BulkBar';
import { ManualAddForm } from './ManualAddForm';

interface CitationsBannersProps {
  xPad: string;
  status: string | null;
  spaceId: string;
  selectedCount: number;
  adding: boolean;
  onClearSelected: () => void;
  onBulkDelete: () => void;
  onBulkSetType: (t: Citation['type']) => void;
  onCloseAdding: () => void;
  onStatus: (s: string | null) => void;
}

export const CitationsBanners = ({
  xPad,
  status,
  spaceId,
  selectedCount,
  adding,
  onClearSelected,
  onBulkDelete,
  onBulkSetType,
  onCloseAdding,
  onStatus,
}: CitationsBannersProps) => {
  return (
    <>
      {status && (
        <div
          className={cn(
            eyebrowRecipe(),
            'border-b border-rule bg-paper-2 py-1.5',
            xPad,
          )}
          role="status"
          data-testid="citations-status"
        >
          {status}
        </div>
      )}

      {selectedCount > 0 && (
        <BulkBar
          xPad={xPad}
          count={selectedCount}
          onClear={onClearSelected}
          onDelete={onBulkDelete}
          onSetType={onBulkSetType}
        />
      )}

      {adding && (
        <ManualAddForm
          spaceId={spaceId}
          xPad={xPad}
          onClose={onCloseAdding}
          onStatus={onStatus}
        />
      )}
    </>
  );
};
