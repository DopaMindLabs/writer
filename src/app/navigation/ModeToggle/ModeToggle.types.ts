import type { IconSource } from '@dopamindlabs/writer-ui';

export type Mode = 'write' | 'focus' | 'read' | 'split' | 'dump';

export type DocumentTabKey = 'write' | 'read' | 'split';

export type ModeTabDefinition =
  | { key: DocumentTabKey; labelKey: string; icon: IconSource; perDoc: true }
  | { key: 'dump'; labelKey: string; icon: IconSource; perDoc: false };
