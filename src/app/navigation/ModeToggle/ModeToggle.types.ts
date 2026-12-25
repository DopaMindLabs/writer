export type Mode = 'write' | 'focus' | 'read' | 'split' | 'dump';

export type DocumentTabKey = 'write' | 'read' | 'split';

export type ModeTabDefinition =
  | { key: DocumentTabKey; labelKey: string; perDoc: true }
  | { key: 'dump'; labelKey: string; perDoc: false };
