export const BRAIN_SPACE_PANE = 'dump';

export const CITATIONS_PANE = 'citations';

export const LIBRARY_PANE = 'library';

/** `media:<id>` keeps an opened PDF inside the pane, deep-linkable like the rest. */
export const MEDIA_PANE_PREFIX = 'media:';

const SPECIAL_PANES = new Set<string>([
  BRAIN_SPACE_PANE,
  CITATIONS_PANE,
  LIBRARY_PANE,
]);

export const isSpecialPane = (withParam: string): boolean =>
  SPECIAL_PANES.has(withParam) || withParam.startsWith(MEDIA_PANE_PREFIX);
