declare module '@retorquere/bibtex-parser' {
  interface Entry {
    key?: string;
    type?: string;
    fields?: Record<string, unknown>;
  }

  export function parse(text: string): { entries?: Entry[] };
}
