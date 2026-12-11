type ChangeListener = (event: MediaQueryListEvent) => void;

export class TestMediaQueryList extends EventTarget implements MediaQueryList {
  readonly media: string;
  readonly matches: boolean;
  onchange = null;

  constructor(media: string, matches = false) {
    super();
    this.media = media;
    this.matches = matches;
  }

  addListener(listener: ChangeListener | null): void {
    if (listener) this.addEventListener('change', listener as EventListener);
  }

  removeListener(listener: ChangeListener | null): void {
    if (listener) this.removeEventListener('change', listener as EventListener);
  }
}
