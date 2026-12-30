import { cn } from '@dopamindlabs/writer-ui/cn';
import type { KeyboardEvent } from 'react';
import type { Citation } from '@/core/database/schema';
import { useCitationEdit } from '@/features/citations/hooks/useCitationEdit';
import { CitationEditActions } from './CitationEditActions';
import { CitationEditFields } from './CitationEditFields';

interface CitationEditRowProps {
  citation: Citation;
  xPad: string;
  onCancel: () => void;
  onSaved: () => void;
  onDelete: () => void;
  onError: (msg: string) => void;
}

export const CitationEditRow = ({
  citation: c,
  xPad,
  onCancel,
  onSaved,
  onDelete,
  onError,
}: CitationEditRowProps) => {
  const { draft, setDraft, busy, handleSave } = useCitationEdit(
    c,
    onSaved,
    onError,
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleSave();
    }
  };

  const editTestId = `citation-edit-${c.id}`;
  return (
    <div
      className={cn('border-b border-rule bg-paper-2 py-3 md:py-4', xPad)}
      onKeyDown={handleKeyDown}
      data-testid={editTestId}
    >
      <CitationEditFields
        draft={draft}
        setDraft={setDraft}
        editTestId={editTestId}
      />
      <CitationEditActions
        busy={busy}
        editTestId={editTestId}
        onCancel={onCancel}
        onDelete={onDelete}
        onSave={() => { void handleSave(); }}
      />
    </div>
  );
};
