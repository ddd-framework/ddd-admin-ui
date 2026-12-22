// The host's extensions of the markdown blocks, without the libraries: toolbar commands of its own, URLs of its own
// schemes resolved for the preview, inline directives drawn by its own components, and the arithmetic of revealing a
// range in the editor. Pure: no React at run time (types only), no peer, no DOM.
import type { ComponentType, ReactNode } from 'react';

/** The editor's text and selection when a host command starts (offsets in UTF-16 code units, like a textarea). */
export interface MarkdownEditorSelection {
  from: number;
  to: number;
  selectedText: string;
  /** The whole text at the start of the command. */
  value: string;
}

/** What a host command puts in place of the selection (`from`..`to`). */
export interface MarkdownEditorCommandResult {
  text: string;
  /** Select the inserted text afterwards (default: the caret stands after it). */
  selectInsertedText?: boolean;
}

/**
 * A toolbar command of the host (`MarkdownEditor toolbarCommands`): a button after the editor's own commands, in the
 * `full` and the `minimal` toolbar. `run` gets the selection and returns the text that replaces it, null to cancel; it
 * may be async (the host opens its own dialog in between, for example to pick a file or a document).
 */
export interface MarkdownEditorCommand {
  /** Unique among the host's commands. */
  id: string;
  /** The button's icon (decorative: `label` names the button). */
  icon: ReactNode;
  /** The accessible name and tooltip of the button. */
  label: string;
  run: (selection: MarkdownEditorSelection) => MarkdownEditorCommandResult | null | Promise<MarkdownEditorCommandResult | null>;
}

/** An edit of the editor's text: replace `from`..`to` by `text`. */
export interface MarkdownEditorCommandEdit {
  from: number;
  to: number;
  text: string;
  selectInsertedText: boolean;
}

/** The editor's text and selection read when a host command's answer arrives. */
export interface MarkdownEditorCurrentState {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

/**
 * Where an answer of a host command goes. Unchanged text: the selection of the start. Text changed while the command
 * ran (an async command, a dialog in between): the range of the start if it still holds the same text, otherwise the
 * current selection.
 */
export const resolveMarkdownCommandRange = (
  selection: MarkdownEditorSelection,
  current: MarkdownEditorCurrentState
): { from: number; to: number } => {
  if (current.value === selection.value) return { from: selection.from, to: selection.to };
  if (selection.to <= current.value.length && current.value.slice(selection.from, selection.to) === selection.selectedText) {
    return { from: selection.from, to: selection.to };
  }
  const from = Math.min(current.selectionStart, current.selectionEnd, current.value.length);
  const to = Math.min(Math.max(current.selectionStart, current.selectionEnd), current.value.length);
  return { from, to };
};

/**
 * Runs a host command and answers the edit to apply, or null when the command cancelled, failed or the editor is gone
 * by the time it answers (`readCurrentState` answers null). A failure of `run` is reported to `onError` and edits
 * nothing.
 */
export const executeMarkdownEditorCommand = async (
  command: MarkdownEditorCommand,
  selection: MarkdownEditorSelection,
  readCurrentState: () => MarkdownEditorCurrentState | null,
  onError?: (error: unknown) => void
): Promise<MarkdownEditorCommandEdit | null> => {
  let result: MarkdownEditorCommandResult | null;
  try {
    result = await command.run(selection);
  } catch (error: unknown) {
    onError?.(error);
    return null;
  }
  if (!result || typeof result.text !== 'string') return null;
  const current = readCurrentState();
  if (!current) return null;
  const range = resolveMarkdownCommandRange(selection, current);
  return { ...range, text: result.text, selectInsertedText: result.selectInsertedText === true };
};

/** A range of the text clamped to it, `from` ≤ `to`. */
export const clampMarkdownRange = (value: string, from: number, to: number): { from: number; to: number } => {
  const length = value.length;
  const start = Math.max(0, Math.min(Number.isFinite(from) ? Math.trunc(from) : 0, length));
  const end = Math.max(0, Math.min(Number.isFinite(to) ? Math.trunc(to) : start, length));
  return start <= end ? { from: start, to: end } : { from: end, to: start };
};

/**
 * The scroll position that shows a line a third from the top of the viewport: `offsetTop` is the top of the line
 * inside the scrolled content, in px.
 */
export const computeMarkdownRevealScrollTop = (offsetTop: number, viewportHeight: number): number =>
  Math.max(0, Math.round(offsetTop - viewportHeight / 3));

/** The top of the line holding `index`, counted by hard line breaks only (the estimate when nothing can be measured). */
export const estimateMarkdownLineTop = (value: string, index: number, lineHeight: number, paddingTop = 0): number => {
  let lines = 0;
  const end = Math.min(index, value.length);
  for (let position = 0; position < end; position++) if (value.charCodeAt(position) === 10) lines++;
  return paddingTop + lines * lineHeight;
};

/** A resolved address of a host scheme: a web or relative URL, optionally a title (a picture's caption, a link's tooltip). */
export interface MarkdownResolvedUrl {
  url: string;
  title?: string;
}

/**
 * Resolves an address of the host's own scheme (`asset:logo`, `doc:guides/setup`) in the preview, for a picture
 * (`image`) or a link (`link`); null leaves it to the sanitiser, which drops it (a picture then shows its
 * description, `rehypePicturesWithoutSource`).
 */
export type MarkdownUrlResolver = (url: string, kind: 'image' | 'link') => MarkdownResolvedUrl | null;

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

/** Whether an address carries a scheme other than `http:` / `https:` (only those reach the host's resolver). */
export const hasOwnMarkdownUrlScheme = (url: string): boolean => {
  const match = SCHEME.exec(url.trim());
  return match !== null && !/^https?$/i.test(match[1] ?? '');
};

/**
 * Whether a resolver's answer may stand in the preview: an absolute `http(s):` URL or a relative one (a path, a query,
 * an anchor); never another scheme and never a protocol-relative `//host`. The sanitiser still runs afterwards.
 */
export const isPermittedResolvedMarkdownUrl = (url: string): boolean => {
  const trimmed = url.trim();
  if (trimmed === '' || trimmed !== url) return false;
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return false;
  if (/^https?:\/\/[^/]/i.test(trimmed)) return true;
  if (trimmed.startsWith('//')) return false;
  const firstDelimiter = trimmed.search(/[/?#]/);
  const head = firstDelimiter === -1 ? trimmed : trimmed.slice(0, firstDelimiter);
  return !head.includes(':');
};

interface MdastNode {
  type: string;
  url?: string;
  title?: string | null;
  identifier?: string;
  name?: string;
  attributes?: Record<string, unknown> | null;
  value?: string;
  data?: Record<string, unknown>;
  position?: { start?: { offset?: number }; end?: { offset?: number } };
  children?: MdastNode[];
  [key: string]: unknown;
}

const walk = (node: MdastNode, visit: (node: MdastNode) => void): void => {
  visit(node);
  node.children?.forEach(child => walk(child, visit));
};

/**
 * A remark plugin (`[remarkResolveMarkdownUrls, resolveUrl]`): every picture, link and definition whose address
 * carries a scheme of its own goes to the host's resolver; a permitted answer (`isPermittedResolvedMarkdownUrl`)
 * replaces the address (and sets the title when the source has none), anything else leaves the address to the
 * sanitiser. A definition counts as a picture when a picture reference uses it.
 */
export const remarkResolveMarkdownUrls = (resolveUrl?: MarkdownUrlResolver) => (tree: unknown) => {
  if (!resolveUrl) return;
  const root = tree as MdastNode;
  const imageIdentifiers = new Set<string>();
  walk(root, node => {
    if (node.type === 'imageReference' && typeof node.identifier === 'string') imageIdentifiers.add(node.identifier);
  });
  walk(root, node => {
    if (node.type !== 'image' && node.type !== 'link' && node.type !== 'definition') return;
    if (typeof node.url !== 'string' || !hasOwnMarkdownUrlScheme(node.url)) return;
    const kind = node.type === 'image' || (node.type === 'definition' && imageIdentifiers.has(node.identifier ?? '')) ? 'image' : 'link';
    let resolved: MarkdownResolvedUrl | null;
    try {
      resolved = resolveUrl(node.url, kind);
    } catch {
      resolved = null;
    }
    if (!resolved || typeof resolved.url !== 'string' || !isPermittedResolvedMarkdownUrl(resolved.url)) return;
    node.url = resolved.url;
    if (typeof resolved.title === 'string' && resolved.title !== '' && !node.title) node.title = resolved.title;
  });
};

/** What a host component of an inline directive gets (`:name[content]{key="value"}`). */
export interface MarkdownDirectiveProps {
  name: string;
  /** The directive's attributes, every value a string (`{flag}` without a value is `''`); never HTML. */
  attributes: Record<string, string>;
  /** The content in brackets, drawn as markdown. */
  children: ReactNode;
}

/** The host's components of inline directives by name (`MarkdownPreview directives`). */
export type MarkdownDirectiveComponents = Readonly<Record<string, ComponentType<MarkdownDirectiveProps>>>;

/** The element a known directive becomes between remark and React (letters only: the preview drops other names). */
export const MARKDOWN_DIRECTIVE_TAG_NAME = 'dddmarkdowndirective';

/** Its attributes in the syntax tree: the directive's name and its attributes as JSON. */
export const MARKDOWN_DIRECTIVE_PROPERTIES = ['dataDirectiveName', 'dataDirectiveAttributes'] as const;

const stringAttributes = (attributes: Record<string, unknown> | null | undefined): Record<string, string> => {
  const strings: Record<string, string> = {};
  for (const [key, value] of Object.entries(attributes ?? {})) {
    if (typeof value === 'string') strings[key] = value;
    else if (value === null || value === undefined) strings[key] = '';
  }
  return strings;
};

/** The attributes the preview carried as JSON, read back as strings (anything malformed answers `{}`). */
export const parseMarkdownDirectiveAttributes = (json: unknown): Record<string, string> => {
  if (typeof json !== 'string' || json === '') return {};
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return stringAttributes(parsed as Record<string, unknown>);
  } catch {
    return {};
  }
};

const DIRECTIVE_TYPES = new Set(['textDirective', 'leafDirective', 'containerDirective']);

const sourceOf = (node: MdastNode, source: string): string => {
  const start = node.position?.start?.offset;
  const end = node.position?.end?.offset;
  if (typeof start === 'number' && typeof end === 'number' && end >= start && end <= source.length) return source.slice(start, end);
  const marker = node.type === 'textDirective' ? ':' : node.type === 'leafDirective' ? '::' : ':::';
  return `${marker}${node.name ?? ''}`;
};

const transformDirectives = (node: MdastNode, names: ReadonlySet<string>, source: string): void => {
  if (!node.children) return;
  node.children = node.children.map(child => {
    if (!DIRECTIVE_TYPES.has(child.type)) {
      transformDirectives(child, names, source);
      return child;
    }
    if (child.type === 'textDirective' && typeof child.name === 'string' && names.has(child.name)) {
      child.data = {
        ...child.data,
        hName: MARKDOWN_DIRECTIVE_TAG_NAME,
        hProperties: { dataDirectiveName: child.name, dataDirectiveAttributes: JSON.stringify(stringAttributes(child.attributes)) },
      };
      transformDirectives(child, names, source);
      return child;
    }
    const literal: MdastNode = { type: 'text', value: sourceOf(child, source) };
    return child.type === 'textDirective' ? literal : { type: 'paragraph', children: [literal] };
  });
};

/**
 * A remark plugin after `remark-directive` (`[remarkMarkdownDirectives, names]`): a text directive with one of the
 * names becomes the element `MARKDOWN_DIRECTIVE_TAG_NAME` (its content stays markdown); every other directive (another
 * name, a leaf or container directive) becomes its source text again, so `10:30` or `note:x` reads as written.
 */
export const remarkMarkdownDirectives =
  (names: readonly string[] = []) =>
  (tree: unknown, file?: { value?: unknown }) => {
    const source = typeof file?.value === 'string' ? file.value : String(file?.value ?? '');
    transformDirectives(tree as MdastNode, new Set(names), source);
  };

/** The part of a sanitise schema the directive extension reads (structural, as in markdownPipeline.ts). */
interface DirectiveSanitizeSchema {
  tagNames?: string[] | null;
  attributes?: Record<string, unknown[]> | null;
  [key: string]: unknown;
}

/**
 * The sanitise schema with the directive element and its two attributes added, so the host's directives survive the
 * sanitiser; nothing else changes. Returns a new schema; the base is kept.
 */
export const extendMarkdownSanitizeSchemaForDirectives = <TSchema extends DirectiveSanitizeSchema>(base: TSchema): TSchema => {
  const tagNames = base.tagNames ?? [];
  const attributes = base.attributes ?? {};
  return {
    ...base,
    tagNames: tagNames.includes(MARKDOWN_DIRECTIVE_TAG_NAME) ? [...tagNames] : [...tagNames, MARKDOWN_DIRECTIVE_TAG_NAME],
    attributes: { ...attributes, [MARKDOWN_DIRECTIVE_TAG_NAME]: [...MARKDOWN_DIRECTIVE_PROPERTIES] },
  };
};

/** Where the focus stands while the editor watches it after a host command inserted its answer. */
export interface MarkdownFocusWatchState {
  /** The editor's text field holds the focus. */
  inTextArea: boolean;
  /** Nobody holds it: the body, or an element no longer in the page. */
  isFree: boolean;
  /** An element of the editor other than its text field holds it (the toolbar button that started the command). */
  inEditor: boolean;
  /** A dialog is still on the page (it may return the focus when it unmounts). */
  dialogOpen: boolean;
}

/**
 * What the editor does on one look at the focus after a host command inserted its answer: `restore` (the focus fell
 * back to the body or the editor's toolbar, typically a dialog returning it after its close animation: put it back into
 * the text), `wait` (a dialog is still closing, or the text holds the focus for now) or `stop` (the user moved the focus
 * elsewhere on purpose).
 */
export const decideMarkdownFocusAfterCommand = (state: MarkdownFocusWatchState): 'restore' | 'wait' | 'stop' => {
  if (state.inTextArea) return 'wait';
  if (state.isFree || state.inEditor) return 'restore';
  return state.dialogOpen ? 'wait' : 'stop';
};

/** How long the editor watches the focus after a host command (ms) and how often it looks. */
export const MARKDOWN_FOCUS_WATCH_MS = 1500;
export const MARKDOWN_FOCUS_WATCH_INTERVAL_MS = 50;

/** A heading level the editor's toolbar can offer (`MarkdownEditor headingLevels`). */
export type MarkdownHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** The heading levels of the `full` toolbar when the host names none. */
export const DEFAULT_MARKDOWN_HEADING_LEVELS: readonly MarkdownHeadingLevel[] = [1, 2, 3];

/** The levels a host asked for, each once, in ascending order; anything that is no level 1–6 is left out. */
export const normalizeMarkdownHeadingLevels = (levels: readonly number[] | undefined): MarkdownHeadingLevel[] => {
  const source = levels ?? DEFAULT_MARKDOWN_HEADING_LEVELS;
  const valid = new Set<MarkdownHeadingLevel>();
  for (const level of source) if (Number.isInteger(level) && level >= 1 && level <= 6) valid.add(level as MarkdownHeadingLevel);
  return [...valid].sort((left, right) => left - right);
};

/** The names of the editor's own toolbar commands, which `MarkdownEditor hiddenCommands` takes (headings: `headingLevels`). */
export const MARKDOWN_TOOLBAR_COMMAND_NAMES = [
  'bold',
  'italic',
  'strikethrough',
  'link',
  'image',
  'unordered-list',
  'ordered-list',
  'checked-list',
  'code',
  'codeBlock',
  'quote',
  'hr',
  'edit',
  'live',
  'preview',
] as const;

/** One of the editor's own toolbar commands (`MARKDOWN_TOOLBAR_COMMAND_NAMES`). */
export type MarkdownToolbarCommandName = (typeof MARKDOWN_TOOLBAR_COMMAND_NAMES)[number];

/**
 * The commands without the ones `hidden` names (`MarkdownEditor hiddenCommands`), in their order; all of them without
 * `hidden`. A command without a name (a host command, a heading) always stays.
 */
export const withoutHiddenMarkdownCommands = <TCommand extends { readonly name?: string }>(
  commands: readonly TCommand[],
  hidden: readonly string[] | undefined
): TCommand[] => {
  if (!hidden || hidden.length === 0) return [...commands];
  const hiddenNames = new Set(hidden);
  return commands.filter(command => command.name === undefined || !hiddenNames.has(command.name));
};

/**
 * The keyboard shortcuts of the editor's own toolbar commands by command name, appended to their translated tooltips
 * (`Bold (Ctrl + B)`); on a Mac the editor also takes ⌘ for the Ctrl of bold, italic, link, image, code, quote and line.
 */
export const MARKDOWN_TOOLBAR_SHORTCUTS: Readonly<Record<string, string>> = {
  bold: 'Ctrl + B',
  italic: 'Ctrl + I',
  strikethrough: 'Ctrl + Shift + X',
  link: 'Ctrl + L',
  image: 'Ctrl + K',
  'unordered-list': 'Ctrl + Shift + U',
  'ordered-list': 'Ctrl + Shift + O',
  'checked-list': 'Ctrl + Shift + C',
  code: 'Ctrl + J',
  codeBlock: 'Ctrl + Shift + J',
  quote: 'Ctrl + Q',
  hr: 'Ctrl + H',
  edit: 'Ctrl + 7',
  live: 'Ctrl + 8',
  preview: 'Ctrl + 9',
};
