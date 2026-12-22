/**
 * On a phone every menu panel opens from the bottom edge. Pair these with the
 * `data-phone-sheet` attribute, which index.css uses to pin the panel's wrapper.
 */
export const phoneMenuPanel =
  'max-md:max-h-[80vh] max-md:overflow-y-auto max-md:rounded-t-2xl max-md:border-0 max-md:p-0 max-md:pt-2 max-md:pb-[calc(0.5rem+env(safe-area-inset-bottom))]';

export const phoneMenuItem =
  'max-md:min-h-[52px] max-md:gap-3.5 max-md:border-b max-md:border-rule-s max-md:px-5 max-md:text-[16px] max-md:last:border-b-0';
