import { describe, it, expect } from 'vitest';
import * as Y from 'yjs';
import { createHeadlessEditor } from '@lexical/headless';
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical';
import { EDITOR_NODES } from '@/editor/nodes/editorNodes';
import { getPlainText } from '@/editor/serialization/serialize';
import { EMPTY_LEXICAL_JSON } from '@/features/documents/body';
import { seedFromLexicalJson } from './seedFromLexicalJson';
import { serializeDocSnapshot } from './serializeDocSnapshot';

const createEditor = () =>
  createHeadlessEditor({
    namespace: 'lorem-editor',
    nodes: EDITOR_NODES,
    onError: (error) => {
      throw error;
    },
  });

const buildBody = (paragraphs: readonly string[]): string => {
  const editor = createEditor();
  editor.update(
    () => {
      const root = $getRoot();
      root.clear();
      for (const paragraph of paragraphs) {
        root.append($createParagraphNode().append($createTextNode(paragraph)));
      }
    },
    { discrete: true },
  );
  return JSON.stringify(editor.getEditorState().toJSON());
};

const decodedText = (seed: Uint8Array): string => {
  const snapshot = serializeDocSnapshot('d1', [seed]);
  return getPlainText(createEditor().parseEditorState(snapshot));
};

describe('seedFromLexicalJson', () => {
  it('seeds an empty body to a doc with a root but no text', () => {
    const seed = seedFromLexicalJson('d1', EMPTY_LEXICAL_JSON);
    expect(seed.byteLength).toBeGreaterThan(0);

    const ydoc = new Y.Doc();
    Y.applyUpdate(ydoc, seed, 'test');
    expect(ydoc.share.has('root')).toBe(true);
    ydoc.destroy();
    expect(decodedText(seed)).toBe('');
  });

  it('seeds a multi-paragraph body so the decoded text matches', () => {
    const seed = seedFromLexicalJson(
      'd1',
      buildBody(['First paragraph.', 'Second paragraph.']),
    );
    const text = decodedText(seed);
    expect(text).toContain('First paragraph.');
    expect(text).toContain('Second paragraph.');
  });

  it('preserves literal angle brackets in paragraph text', () => {
    const text = 'Replace <chapter> with the title.';
    const seed = seedFromLexicalJson('d1', buildBody([text]));
    expect(decodedText(seed)).toBe(text);
  });
});
