import { Icon } from '@dopamindlabs/writer-ui/icon';
import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { NOTE_KIND_LABEL } from '@/features/brain-space/data/noteKindLabel';
import { NoteKind } from '@/core/database/schema';

interface CanvasToolbarProps {
  toolbarKinds: NoteKind[];
  onAddNote: (kind: NoteKind) => void;
}

export const CanvasToolbar = ({ toolbarKinds, onAddNote }: CanvasToolbarProps) => (
  <div
    data-tour="tour-brainspace-add-note"
    data-testid="brain-canvas-toolbar"
    className="absolute bottom-5 left-1/2 -translate-x-1/2 border border-ink bg-paper"
  >
    {toolbarKinds.map((kind, i) => (
      <ButtonBase
        key={kind}
        data-testid={`brain-canvas-tool-${kind}`}
        onClick={() => { onAddNote(kind); }}
        className={
          'inline-flex items-center gap-1 px-3 py-1.5 font-sans text-[12px] text-ink-3 hover:text-ink' +
          (i < toolbarKinds.length - 1 ? ' border-r border-rule' : '')
        }
      >
        <Icon icon="add" size="xs" />
        {NOTE_KIND_LABEL[kind]}
      </ButtonBase>
    ))}
  </div>
);
