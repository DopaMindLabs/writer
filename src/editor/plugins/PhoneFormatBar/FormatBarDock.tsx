import { useMemo, useState, type ReactNode } from 'react';
import { FormatBarSlotContext } from './FormatBarSlotContext';

interface FormatBarDockProps {
  spaceId: string;
  children: ReactNode;
}

/** A column holding the scrolling text, with room under it for the phone's formatting bar. */
export const FormatBarDock = ({ spaceId, children }: FormatBarDockProps) => {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const slot = useMemo(() => ({ host, spaceId }), [host, spaceId]);
  return (
    <FormatBarSlotContext value={slot}>
      <div className="flex h-full min-w-0 flex-1 flex-col">
        {children}
        <div ref={setHost} className="contents" />
      </div>
    </FormatBarSlotContext>
  );
};
