import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  FORMAT_TEXT_COMMAND,
  type BaseSelection,
  type LexicalEditor,
} from 'lexical';
import { $setBlocksType } from '@lexical/selection';
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
  type HeadingTagType,
} from '@lexical/rich-text';
import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListNode,
  REMOVE_LIST_COMMAND,
} from '@lexical/list';
import { $getNearestNodeOfType } from '@lexical/utils';

export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'quote'
  | 'bullet'
  | 'number';

export type HeadingLevel = Extract<HeadingTagType, 'h1' | 'h2' | 'h3' | 'h4'>;

export const getActiveBlockType = (): BlockType => {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return 'paragraph';
  const anchorNode = selection.anchor.getNode();
  const element =
    anchorNode.getKey() === 'root'
      ? anchorNode
      : anchorNode.getTopLevelElementOrThrow();

  if ($isHeadingNode(element)) {
    const tag = element.getTag();
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      return tag;
    }
    return 'paragraph';
  }
  if ($isQuoteNode(element)) return 'quote';

  const nearestList = $getNearestNodeOfType(anchorNode, ListNode);
  if ($isListNode(nearestList)) {
    return nearestList.getListType() === 'number' ? 'number' : 'bullet';
  }
  return 'paragraph';
};

export const readActiveBlockType = (editor: LexicalEditor): BlockType => {
  let result: BlockType = 'paragraph';
  editor.getEditorState().read(() => {
    result = getActiveBlockType();
  });
  return result;
};

export const applyHeading = (
  editor: LexicalEditor,
  level: HeadingLevel,
): void => {
  editor.update(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;
    const active = getActiveBlockType();
    if (active === level) {
      $setBlocksType(selection, () => $createParagraphNode());
    } else {
      $setBlocksType(selection, () => $createHeadingNode(level));
    }
  });
};

export const toggleQuote = (editor: LexicalEditor): void => {
  editor.update(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;
    const active = getActiveBlockType();
    if (active === 'quote') {
      $setBlocksType(selection, () => $createParagraphNode());
    } else {
      $setBlocksType(selection, () => $createQuoteNode());
    }
  });
};

export const toggleList = (
  editor: LexicalEditor,
  kind: 'bullet' | 'number',
): void => {
  const active = readActiveBlockType(editor);
  if (active === kind) {
    editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
    return;
  }
  editor.dispatchCommand(
    kind === 'bullet'
      ? INSERT_UNORDERED_LIST_COMMAND
      : INSERT_ORDERED_LIST_COMMAND,
    undefined,
  );
};

const applyParagraph = (editor: LexicalEditor): void => {
  if (['bullet', 'number'].includes(readActiveBlockType(editor))) {
    editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
    return;
  }
  editor.update(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) $setBlocksType(selection, () => $createParagraphNode());
  });
};

/** Sets the block style outright; choosing the current style changes nothing. */
export const setBlockStyle = (editor: LexicalEditor, style: BlockType): void => {
  if (readActiveBlockType(editor) === style) return;
  if (style === 'paragraph') applyParagraph(editor);
  else if (style === 'quote') toggleQuote(editor);
  else if (style === 'bullet' || style === 'number') toggleList(editor, style);
  else applyHeading(editor, style);
};

/** Inserts at the caret, or at the end when the caret was never placed. */
/** Whether the caret sits straight after a letter or full stop, with no gap. */
const $followsWord = (selection: BaseSelection): boolean => {
  if (!$isRangeSelection(selection)) return false;
  const start = selection.isBackward() ? selection.focus : selection.anchor;
  const node = start.getNode();
  return $isTextNode(node) && /\S$/.test(node.getTextContent().slice(0, start.offset));
};

/** Drops text in at the caret, spaced from the word before it. */
export const insertPlainText = (editor: LexicalEditor, text: string): void => {
  editor.update(() => {
    const selection = $getSelection() ?? $getRoot().selectEnd();
    selection.insertText($followsWord(selection) ? ` ${text}` : text);
  });
};

export const toggleInlineFormat = (
  editor: LexicalEditor,
  format: 'bold' | 'italic',
): void => {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
};

export interface ActiveFormats {
  block: BlockType;
  bold: boolean;
  italic: boolean;
}

export const readActiveFormats = (editor: LexicalEditor): ActiveFormats => {
  let block: BlockType = 'paragraph';
  let bold = false;
  let italic = false;
  editor.getEditorState().read(() => {
    block = getActiveBlockType();
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      bold = selection.hasFormat('bold');
      italic = selection.hasFormat('italic');
    }
  });
  return { block, bold, italic };
};
