import { useMediaQuery } from './useMediaQuery';

/** True below the `md` breakpoint. For layouts that differ in kind; use `max-md:` to restyle. */
export const useIsPhone = (): boolean => useMediaQuery('(max-width: 767px)');
