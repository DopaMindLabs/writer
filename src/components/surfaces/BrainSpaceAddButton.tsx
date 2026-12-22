import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from '@/components/libs/icons';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import { NOTE_KIND_LABEL } from '@/data/note-kinds';
import type { NoteKind } from '@/db/schema';

interface BrainSpaceAddButtonProps {
  kinds: NoteKind[];
  onAdd: (kind: NoteKind) => void;
}

/** Sits by the thumb. With one card type it adds straight away; with more, it asks which. */
export const BrainSpaceAddButton = ({ kinds, onAdd }: BrainSpaceAddButtonProps) => {
  const { t } = useTranslation('screens');
  const [open, setOpen] = useState(false);
  const press = () => {
    if (kinds.length === 1) onAdd(kinds[0]);
    else setOpen(true);
  };
  return (
    <>
      <Button
        data-testid="brain-add"
        data-tour="tour-brainspace-add-note"
        onClick={press}
        className="absolute bottom-4 right-4 gap-2 shadow-md"
      >
        <Plus className="h-5 w-5" aria-hidden />
        {t('brainSpace.canvas.add')}
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title={t('brainSpace.canvas.addTitle')}
        data-testid="brain-add-sheet"
      >
        <ul>
          {kinds.map((kind) => (
            <li key={kind}>
              <button
                type="button"
                data-testid={`brain-add-${kind}`}
                onClick={() => {
                  setOpen(false);
                  onAdd(kind);
                }}
                className={sheetRow}
              >
                <span className="block first-letter:uppercase">{NOTE_KIND_LABEL[kind]}</span>
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </>
  );
};
