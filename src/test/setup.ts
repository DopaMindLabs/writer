import { TestMediaQueryList } from './TestMediaQueryList';
import './blob-polyfill';
import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import '@/i18n';
import { beforeEach, expect } from 'vitest';
import { useUI } from '@/store/ui';

const initialUIState = useUI.getState();

const REACT_ID_TOKEN = /^(?:radix-)?_r_[a-z0-9]+_$/i;
expect.addSnapshotSerializer({
  test: (val) => typeof val === 'string' && REACT_ID_TOKEN.test(val),
  serialize: (val, config, indentation, depth, refs, printer) =>
    printer(
      (val as string).replace(/_r_[a-z0-9]+_/gi, '_r_*_'),
      config,
      indentation,
      depth,
      refs,
    ),
});

if (typeof Element !== 'undefined') {
  type WithPointerCapture = Element & {
    setPointerCapture: (id: number) => void;
    hasPointerCapture: (id: number) => boolean;
    releasePointerCapture: (id: number) => void;
  };
  const proto = Element.prototype as Partial<WithPointerCapture>;
  if (!proto.setPointerCapture) proto.setPointerCapture = () => {};
  if (!proto.hasPointerCapture) proto.hasPointerCapture = () => false;
  if (!proto.releasePointerCapture) proto.releasePointerCapture = () => {};
  const scrollProto = Element.prototype as Partial<{
    scrollIntoView: () => void;
  }>;
  if (!scrollProto.scrollIntoView) scrollProto.scrollIntoView = () => {};
}

if (typeof File !== 'undefined' && !('text' in File.prototype)) {
  (
    File.prototype as unknown as { text: () => Promise<string> }
  ).text = function (this: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => { resolve(String(reader.result ?? '')); };
      reader.onerror = () => { reject(reader.error); };
      reader.readAsText(this);
    });
  };
}

if (typeof URL !== 'undefined') {
  const u = URL as unknown as {
    createObjectURL: (obj: Blob) => string;
    revokeObjectURL: (url: string) => void;
  };
  let counter = 0;
  u.createObjectURL = () => `blob:mock/${String(++counter)}`;
  u.revokeObjectURL = () => {};
}

// jsdom has no layout. Radix measures the slider thumb on mount, and
// Playwright exercises the actual track geometry and pointer capture.
if (typeof ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class implements ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
}

if (typeof globalThis !== 'undefined' && !('IntersectionObserver' in globalThis)) {
  // jsdom ships no IntersectionObserver; a no-op keeps components that lazily
  // observe (e.g. the thumbnail rail) from throwing. Tests that need to drive
  // visibility stub their own via vi.stubGlobal, which overrides this default.
  class NoopIntersectionObserver {
    readonly callback: IntersectionObserverCallback;
    readonly root: Element | Document | null;
    readonly rootMargin: string;
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.callback = callback;
      this.root = options?.root ?? null;
      this.rootMargin = options?.rootMargin ?? '0px';
    }
    readonly thresholds: readonly number[] = [];
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
  (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver =
    NoopIntersectionObserver;
}

if (typeof window !== 'undefined') {
  const w = window as unknown as {
    localStorage?: Storage;
    matchMedia?: (q: string) => MediaQueryList;
  };
  if (!w.matchMedia) {
    w.matchMedia = (query) => new TestMediaQueryList(query);
  }

  if (!w.localStorage) {
    const store = new Map<string, string>();
    w.localStorage = {
      get length() {
        return store.size;
      },
      clear: () => { store.clear(); },
      getItem: (k) => (store.has(k) ? (store.get(k)!) : null),
      setItem: (k, v) => {
        store.set(k, String(v));
      },
      removeItem: (k) => {
        store.delete(k);
      },
      key: (i) => Array.from(store.keys())[i] ?? null,
    } satisfies Storage;
  }
}

// Only import the app database if a previous test created storage. Check the
// catalogue, since closing a connection does not remove its data.
const resetAppDatabase = async (): Promise<void> => {
  const databases = await indexedDB.databases();
  if (databases.length === 0) return;
  const { db } = await import('@/db/db');
  if (!databases.some(({ name }) => name === db.name)) return;
  await Promise.all(db.tables.map((table) => table.clear()));
};

beforeEach(async () => {
  await resetAppDatabase();
  useUI.setState(initialUIState, true);
  window.localStorage.clear();
});
