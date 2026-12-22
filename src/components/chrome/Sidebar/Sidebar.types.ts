import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import type {
  DraggableAttributes,
  DraggableSyntheticListeners,
} from '@/components/libs/dnd';

/**
 * The props a sortable wrapper hands to the element that should act as the drag
 * grab surface (press-and-move to drag — long-press on touch — and focusable
 * for keyboard reordering).
 */
export interface DragActivator {
  ref: (element: HTMLElement | null) => void;
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
}

export interface SidebarProps {
  spaceId: string;
  activeDocId: string | null;
  className?: string;
  /** Replaces the space heading, e.g. with the phone drawer's space switcher. */
  header?: ReactNode;
}

export interface AddingState {
  sectionId: string;
  value: string;
}

export type TranslateFn = (
  ...args: [key: string] | [key: string, options: { count: number }]
) => string;

export interface AddController {
  adding: AddingState | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: () => void;
}

export interface AddSectionController {
  adding: boolean;
  value: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onStart: () => void;
  onChange: (value: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: () => void;
}

export interface InlineRename {
  editing: boolean;
  draft: string;
  /** Message of a failed save; editing stays open until it is resolved. */
  error: string | null;
  setDraft: (next: string) => void;
  beginEdit: () => void;
  /** Resolves true when the rename saved (or was a no-op) and editing closed. */
  commit: () => Promise<boolean>;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
}
