import { createContext } from 'react';

export interface FormatBarSlot {
  /** Where the bar docks: under the text, directly above the keyboard. */
  host: HTMLElement | null;
  /** The space whose citations the bar offers. */
  spaceId: string;
}

/** Null when the editor sits in a surface with no room for a docked bar. */
export const FormatBarSlotContext = createContext<FormatBarSlot | null>(null);
