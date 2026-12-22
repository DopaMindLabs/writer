import { TestMediaQueryList } from './TestMediaQueryList';

/** Makes `useIsPhone` report a phone until mocks are restored. */
export const stubPhoneViewport = (): void => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) => new TestMediaQueryList(query, query === '(max-width: 767px)'),
  );
};
