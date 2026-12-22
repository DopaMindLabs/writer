import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { $createParagraphNode, $createTextNode, $getRoot, defineExtension, type LexicalEditor } from 'lexical';
import userEvent from '@testing-library/user-event';
import { db } from '@/db/db';
import { EDITOR_NODES } from '@/editor/nodes';
import { useUI } from '@/store/ui';
import { sampleMetadata } from '@/test/fixtures';
import { TestMediaQueryList } from '@/test/TestMediaQueryList';
import { act, renderWithProviders, screen, waitFor } from '@/test/test-utils';
import { FormatBarDock } from './FormatBarDock';
import { PhoneFormatBarPlugin } from './PhoneFormatBarPlugin';

let editor: LexicalEditor;

const CaptureEditor = () => {
  [editor] = useLexicalComposerContext();
  return null;
};

const extension = defineExtension({
  name: 'test/format-bar',
  namespace: 'test',
  nodes: EDITOR_NODES,
  onError: (e: Error) => { throw e; },
  $initialEditorState: () => {
    const paragraph = $createParagraphNode().append($createTextNode('The bell rang'));
    $getRoot().append(paragraph);
    paragraph.selectEnd();
  },
});

const Harness = () => (
  <FormatBarDock spaceId="s1">
    <LexicalExtensionComposer extension={extension} contentEditable={null}>
      <RichTextPlugin
        contentEditable={<ContentEditable data-testid="body" />}
        ErrorBoundary={LexicalErrorBoundary}
      />
      <ListPlugin />
      <CaptureEditor />
      <PhoneFormatBarPlugin />
    </LexicalExtensionComposer>
  </FormatBarDock>
);

const stubPointer = (coarse: boolean) => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) => new TestMediaQueryList(query, coarse && query === '(pointer: coarse)'),
  );
};

const openBar = async () => {
  renderWithProviders(<Harness />);
  act(() => { screen.getByTestId('body').focus(); });
  return screen.findByTestId('phone-format-bar');
};

const press = (testId: string) => userEvent.click(screen.getByTestId(testId));

describe('PhoneFormatBarPlugin', () => {
  beforeEach(() => {
    stubPointer(true);
    // jsdom has no layout; Lexical measures the caret when it scrolls to it.
    Range.prototype.getBoundingClientRect = () => new DOMRect();
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it('stays away from a mouse', () => {
    stubPointer(false);
    renderWithProviders(<Harness />);
    act(() => { screen.getByTestId('body').focus(); });
    expect(screen.queryByTestId('phone-format-bar')).not.toBeInTheDocument();
  });

  it('shows while the text has focus and tells the tabs to step aside', async () => {
    await openBar();
    expect(useUI.getState().formatBarOpen).toBe(true);
    await press('format-bar-hide');
    await waitFor(() => {
      expect(screen.queryByTestId('phone-format-bar')).not.toBeInTheDocument();
    });
    expect(useUI.getState().formatBarOpen).toBe(false);
  });

  it.each(['bold', 'italic'])('turns %s on without taking focus from the text', async (name) => {
    await openBar();
    await press(`format-bar-${name}`);
    await waitFor(() => {
      expect(screen.getByTestId(`format-bar-${name}`)).toHaveAttribute('aria-pressed', 'true');
    });
    expect(screen.getByTestId('body')).toHaveFocus();
  });

  it('makes a list and undoes nothing it should not', async () => {
    await openBar();
    await press('format-bar-list');
    await waitFor(() => {
      expect(screen.getByTestId('body').querySelector('ul')).toHaveTextContent('The bell rang');
    });
    await press('format-bar-undo');
    expect(screen.getByTestId('body')).toHaveTextContent('The bell rang');
  });

  it.each([
    ['h1', 'h1'],
    ['h2', 'h2'],
    ['h3', 'h3'],
    ['quote', 'blockquote'],
    ['bullet', 'ul'],
    ['number', 'ol'],
  ])('applies the %s style and returns to body text', async (style, tag) => {
    await openBar();
    await press('format-bar-styles');
    await press(`format-bar-style-${style}`);
    const body = screen.getByTestId('body');
    await waitFor(() => { expect(body.querySelector(tag)).toHaveTextContent('The bell rang'); });
    // Choosing the current style again must not switch it off.
    await press(`format-bar-style-${style}`);
    expect(body.querySelector(tag)).toBeInTheDocument();
    await press('format-bar-style-paragraph');
    await waitFor(() => { expect(body.querySelector(tag)).not.toBeInTheDocument(); });
    expect(body.querySelector('p')).toHaveTextContent('The bell rang');
  });

  describe('citations', () => {
    const seedCitation = () =>
      db.citations.put({
        ...sampleMetadata(),
        id: 'c1',
        spaceId: 's1',
        key: 'smith2003',
        authors: 'Linda Smith, Esther Thelen',
        title: 'Development as a dynamic system',
        year: 2003,
        type: 'article',
        useCount: 0,
      });

    it('inserts the chosen citation at the caret', async () => {
      await seedCitation();
      await openBar();
      await press('format-bar-cite');
      await userEvent.click(await screen.findByTestId('cite-pick-c1'));
      await waitFor(() => {
        expect(screen.getByTestId('body')).toHaveTextContent('The bell rang (Smith and Thelen, 2003)');
      });
      expect(screen.queryByTestId('phone-cite-picker')).not.toBeInTheDocument();
    });

    it('says when nothing matches the search', async () => {
      await seedCitation();
      await openBar();
      await press('format-bar-cite');
      await screen.findByTestId('cite-pick-c1');
      await userEvent.type(screen.getByRole('searchbox', { name: 'Search citations' }), 'zzz');
      expect(await screen.findByText('No citations match.')).toBeInTheDocument();
    });

    it('says when the space has none', async () => {
      await openBar();
      await press('format-bar-cite');
      expect(await screen.findByText('This space has no citations yet.')).toBeInTheDocument();
    });
  });

  it('keeps formats current when the editor changes underneath', async () => {
    await openBar();
    await press('format-bar-styles');
    act(() => {
      editor.update(() => { $getRoot().clear().append($createParagraphNode()); }, { discrete: true });
    });
    expect(screen.getByTestId('format-bar-style-paragraph')).toHaveAttribute('aria-pressed', 'true');
  });

  describe('snapshot', () => {
    it('should match the bar with its styles open', async () => {
      const bar = await openBar();
      await press('format-bar-styles');
      expect(bar).toMatchSnapshot();
    });
  });
});
