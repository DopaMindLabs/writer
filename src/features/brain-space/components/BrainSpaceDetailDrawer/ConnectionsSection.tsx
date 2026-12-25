import { useTranslation } from 'react-i18next';
import type { Note, Connection } from '@/core/database/schema';
import { TypographyLabel } from '@dopamindlabs/writer-ui/typography';
import { ConnectionRow } from './ConnectionRow';

interface ConnectionsSectionProps {
  incoming: Connection[];
  outgoing: Connection[];
  relatedById: Map<string, Note>;
  onFocusNote: (id: string) => void;
  onDeleteConnection: (connectionId: string) => void;
}

export const ConnectionsSection = ({
  incoming,
  outgoing,
  relatedById,
  onFocusNote,
  onDeleteConnection,
}: ConnectionsSectionProps) => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TypographyLabel asChild className="mb-2">
        <h3 data-testid="brain-detail-drawer-connections-heading">
          {t('brainSpace.drawer.connectionsHeading', { count: incoming.length + outgoing.length })}
        </h3>
      </TypographyLabel>
      {incoming.length + outgoing.length === 0 ? (
        <p
          data-testid="brain-detail-drawer-connections-empty"
          className="font-sans text-[12px] text-ink-3"
        >
          {t('brainSpace.drawer.connectionsEmpty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {outgoing.map((connection) => {
            const relatedNote = relatedById.get(connection.toNoteId);
            return (
              <ConnectionRow
                key={connection.id}
                direction="out"
                note={relatedNote}
                onFocus={() => { if (relatedNote) onFocusNote(relatedNote.id); }}
                onDelete={() => { onDeleteConnection(connection.id); }}
                testIdBase={`brain-detail-drawer-connection-${connection.id}`}
              />
            );
          })}
          {incoming.map((connection) => {
            const relatedNote = relatedById.get(connection.fromNoteId);
            return (
              <ConnectionRow
                key={connection.id}
                direction="in"
                note={relatedNote}
                onFocus={() => { if (relatedNote) onFocusNote(relatedNote.id); }}
                onDelete={() => { onDeleteConnection(connection.id); }}
                testIdBase={`brain-detail-drawer-connection-${connection.id}`}
              />
            );
          })}
        </ul>
      )}
    </section>
  );
};
