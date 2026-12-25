import { BrainSpaceConnection } from '@/features/brain-space/components/BrainSpaceConnection';
import type { Note, Connection } from '@/core/database/schema';
import type { ContentExtent } from './BrainSpaceCanvas.types';

interface ConnectionsLayerProps {
  connections: Connection[];
  notesById: Map<string, Note>;
  extent: ContentExtent;
}

export const ConnectionsLayer = ({
  connections,
  notesById,
  extent,
}: ConnectionsLayerProps) => (
  <svg
    className="pointer-events-none absolute left-0 top-0"
    width={extent.width}
    height={extent.height}
    style={{ pointerEvents: 'none' }}
  >
    <g style={{ pointerEvents: 'auto' }}>
      {connections.map((c) => {
        const from = notesById.get(c.fromNoteId);
        const to = notesById.get(c.toNoteId);
        if (!from || !to) return null;
        return (
          <BrainSpaceConnection key={c.id} connection={c} from={from} to={to} />
        );
      })}
    </g>
  </svg>
);
