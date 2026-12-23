'use client';

import { type DragEvent, type KeyboardEvent, type Ref, useImperativeHandle, useMemo, useRef } from 'react';

import { type TranslateFn, useTranslate } from '../i18n/index.ts';
import { cn, FIELD_FOCUS_WITHIN_CLASS, Skeleton, Textarea } from '../primitives/index.ts';
import type { MarkdownToolbarCommand } from './loadMarkdownLibrary.ts';
import {
  clampMarkdownRange,
  computeMarkdownRevealScrollTop,
  decideMarkdownFocusAfterCommand,
  estimateMarkdownLineTop,
  executeMarkdownEditorCommand,
  MARKDOWN_FOCUS_WATCH_INTERVAL_MS,
  MARKDOWN_FOCUS_WATCH_MS,
  MARKDOWN_TOOLBAR_SHORTCUTS,
  type MarkdownDirectiveComponents,
  type MarkdownEditorCommand,
  type MarkdownEditorSelection,
  type MarkdownHeadingLevel,
  type MarkdownToolbarCommandName,
  type MarkdownUrlResolver,
  normalizeMarkdownHeadingLevels,
  withoutHiddenMarkdownCommands,
} from './markdownExtensions.ts';
import { MARKDOWN_EDITOR_PREVIEW_STYLE, MARKDOWN_EDITOR_ROOT_STYLE } from './markdownPreviewClasses.ts';
import { type MarkdownColorMode, useMarkdownColorMode, useMarkdownLibrary } from './useMarkdownLibrary.ts';
import { useMarkdownPreviewPipeline } from './useMarkdownPreviewPipeline.tsx';

/** What a host reaches through `<MarkdownEditor ref={…} />`. */
export interface MarkdownEditorHandle {
  /**
   * Selects `from`..`to` (offsets of the text, clamped to it), focuses the field and scrolls the range into view (a
   * third from the top). Does nothing while the editor is still loading.
   */
  revealRange: (from: number, to: number) => void;
  focus: () => void;
}

/** Height of one text row in px: `rows × 24` gives the editor height of a content field. */
export const MARKDOWN_ROW_HEIGHT = 24;

export interface MarkdownEditorProps {
  /** Id of the textarea (a `<label for>` names it). */
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Editor height in px (default 192, eight rows). */
  height?: number;
  placeholder?: string;
  disabled?: boolean;
  /** Accessible name when no `<label for={id}>` names the textarea. */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  /** `full` (default): content fields; `minimal`: short messages (no headings, images, quotes; edit ↔ preview only). */
  toolbar?: 'full' | 'minimal';
  /**
   * The heading levels the `full` toolbar offers, one button each (`H1` … `H6`, ⌘ / Ctrl + the level); default
   * `[1, 2, 3]`, `[]` offers none. Ignored by the `minimal` toolbar.
   */
  headingLevels?: readonly MarkdownHeadingLevel[];
  /** Swallow file drops (the surrounding block uploads them); without it the editor inserts nothing either way. */
  ignoreDrops?: boolean;
  /** Key handler of the textarea (for example ⌘ / Ctrl + Enter to send). */
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  /** The editor's own colours: from the nearest `.dark` ancestor (`auto`, default) or fixed. */
  colorMode?: MarkdownColorMode;
  /**
   * The host's own toolbar commands, after the editor's (both toolbars): each gets the selection and returns the text
   * that replaces it, null to cancel, also async. Not shown in the plain-textarea fallback.
   */
  toolbarCommands?: readonly MarkdownEditorCommand[];
  /**
   * The editor's own commands to leave out, by name (`MARKDOWN_TOOLBAR_COMMAND_NAMES`: `'image'`, `'link'`, `'quote'`,
   * `'edit'` / `'live'` / `'preview'` of the mode switch, …), in both toolbars; their keyboard shortcuts go with them.
   * Default: none, every command shows. Headings: `headingLevels`.
   */
  hiddenCommands?: readonly MarkdownToolbarCommandName[];
  /** The preview's resolver of the host's address schemes (`MarkdownPreview resolveUrl`). */
  resolveUrl?: MarkdownUrlResolver;
  /** The preview's components of inline directives (`MarkdownPreview directives`). */
  directives?: MarkdownDirectiveComponents;
  /** The directive syntax for them (`MarkdownPreview remarkDirective`: the host's import of `remark-directive`). */
  remarkDirective?: unknown;
  /** `revealRange(from, to)` and `focus()`. */
  ref?: Ref<MarkdownEditorHandle>;
  className?: string;
}

interface EditorTextApi {
  textArea: HTMLTextAreaElement;
  setSelectionRange: (selection: { start: number; end: number }) => unknown;
  replaceSelection: (text: string) => unknown;
}

interface EditorExecuteState {
  text: string;
  selectedText: string;
  selection: { start: number; end: number };
}

const isDialogOnPage = (document: Document): boolean =>
  document.querySelector('[data-slot="dialog-content"], [role="dialog"], [role="alertdialog"]') !== null;

/** The running focus watch of each text field: a newer command's watch replaces the older one. */
const focusWatchOf = new WeakMap<HTMLTextAreaElement, object>();

/**
 * Keeps the focus in the text after a host command inserted its answer: a dialog the command opened returns the focus
 * to the toolbar button after its close animation, after the editor focused the text. For a short while every fall of
 * the focus back to the body or the editor's toolbar puts it back, with the selection the answer left; a focus the
 * user moves elsewhere ends the watch.
 */
const keepFocusInTextAfterCommand = (textArea: HTMLTextAreaElement) => {
  const document = textArea.ownerDocument;
  const view = document?.defaultView;
  if (!document || !view) return;
  const watch = {};
  focusWatchOf.set(textArea, watch);
  let selectionStart = textArea.selectionStart;
  let selectionEnd = textArea.selectionEnd;
  const editor = textArea.closest('[data-slot="markdown-editor"]');
  const deadline = Date.now() + MARKDOWN_FOCUS_WATCH_MS;
  let quietLooks = 0;
  const look = () => {
    // an unmounted editor, the end of the window or a newer command's watch end this one (no timer is left behind)
    if (!textArea.isConnected || Date.now() > deadline || focusWatchOf.get(textArea) !== watch) return;
    const active = document.activeElement;
    const dialogOpen = isDialogOnPage(document);
    const decision = decideMarkdownFocusAfterCommand({
      inTextArea: active === textArea,
      isFree: !active || active === document.body || !active.isConnected,
      inEditor: active !== null && active !== textArea && editor?.contains(active) === true,
      dialogOpen,
    });
    if (decision === 'stop') return;
    if (active === textArea) {
      // the user may type or select meanwhile: a later restore keeps the selection the text field had last
      selectionStart = textArea.selectionStart;
      selectionEnd = textArea.selectionEnd;
    }
    if (decision === 'restore') {
      quietLooks = 0;
      textArea.focus({ preventScroll: true });
      textArea.setSelectionRange(selectionStart, selectionEnd);
    } else if (!dialogOpen) {
      quietLooks += 1;
      // a dialog returns the focus one task after it unmounted: a few quiet looks after the last one is gone suffice
      if (quietLooks >= 3) return;
    }
    view.setTimeout(look, MARKDOWN_FOCUS_WATCH_INTERVAL_MS);
  };
  view.setTimeout(look, 0);
};

const warnCommandFailure = (error: unknown) => {
  if (process.env.NODE_ENV !== 'production') console.warn('[ddd-admin-ui] a markdown toolbar command failed', error);
};

/**
 * The label of one of the editor's own commands in the host's language (null: a command this package does not name,
 * which keeps the library's text). Literal calls: the text manifest reads them.
 */
const translateToolbarLabel = (name: string | undefined, t: TranslateFn): string | null => {
  switch (name) {
    case 'bold': return t('Bold', { context: 'markdown-toolbar' });
    case 'italic': return t('Italic', { context: 'markdown-toolbar' });
    case 'strikethrough': return t('Strikethrough', { context: 'markdown-toolbar' });
    case 'link': return t('Link', { context: 'markdown-toolbar' });
    case 'image': return t('Image', { context: 'markdown-toolbar' });
    case 'unordered-list': return t('Bulleted list', { context: 'markdown-toolbar' });
    case 'ordered-list': return t('Numbered list', { context: 'markdown-toolbar' });
    case 'checked-list': return t('Checklist', { context: 'markdown-toolbar' });
    case 'code': return t('Code', { context: 'markdown-toolbar' });
    case 'codeBlock': return t('Code block', { context: 'markdown-toolbar' });
    case 'quote': return t('Quote', { context: 'markdown-toolbar' });
    case 'hr': return t('Horizontal line', { context: 'markdown-toolbar' });
    case 'edit': return t('Edit', { context: 'markdown-toolbar' });
    case 'live': return t('Edit and preview', { context: 'markdown-toolbar' });
    case 'preview': return t('Preview', { context: 'markdown-toolbar' });
    default: return null;
  }
};

/** The editor's command for a host command: runs it, then replaces the (re-validated) range on the live textarea. */
const toEditorCommand = (command: MarkdownEditorCommand): MarkdownToolbarCommand => ({
  name: `host:${command.id}`,
  keyCommand: `host:${command.id}`,
  icon: (
    <span aria-hidden="true" data-markdown-command={command.id} className="inline-flex size-3 items-center justify-center [&_svg]:size-3">
      {command.icon}
    </span>
  ),
  buttonProps: { 'aria-label': command.label, title: command.label },
  execute: (state: EditorExecuteState, api: EditorTextApi) => {
    const textArea = api.textArea;
    const selection: MarkdownEditorSelection = {
      from: state.selection.start,
      to: state.selection.end,
      selectedText: state.selectedText,
      value: state.text,
    };
    void executeMarkdownEditorCommand(
      command,
      selection,
      () =>
        textArea.isConnected
          ? { value: textArea.value, selectionStart: textArea.selectionStart, selectionEnd: textArea.selectionEnd }
          : null,
      warnCommandFailure
    ).then(edit => {
      if (!textArea.isConnected) return;
      if (!edit) {
        // cancelled or failed: the text keeps the selection of the start, the focus goes back from the button
        textArea.focus({ preventScroll: true });
        textArea.setSelectionRange(selection.from, selection.to);
        keepFocusInTextAfterCommand(textArea);
        return;
      }
      textArea.focus();
      api.setSelectionRange({ start: edit.from, end: edit.to });
      api.replaceSelection(edit.text);
      if (edit.selectInsertedText) api.setSelectionRange({ start: edit.from, end: edit.from + edit.text.length });
      keepFocusInTextAfterCommand(textArea);
    });
  },
});

/** The editor's heading command of a level with an icon the size of the other buttons and a translated label. */
const toHeadingCommand = (command: MarkdownToolbarCommand, level: MarkdownHeadingLevel, label: string): MarkdownToolbarCommand => ({
  ...command,
  icon: (
    <span aria-hidden="true" data-markdown-heading={level} className="inline-flex h-3 items-center text-[11px] leading-none font-semibold">
      H{level}
    </span>
  ),
  buttonProps: { 'aria-label': label, title: label },
});

/** The editor's own command with its tooltip and accessible name in the host's language (`label`, then the shortcut). */
const toTranslatedCommand = (command: MarkdownToolbarCommand, label: string | null): MarkdownToolbarCommand => {
  if (label === null) return command;
  const shortcut = MARKDOWN_TOOLBAR_SHORTCUTS[command.name ?? ''];
  const text = shortcut ? `${label} (${shortcut})` : label;
  const buttonProps = typeof command.buttonProps === 'object' && command.buttonProps !== null ? command.buttonProps : {};
  return { ...command, buttonProps: { ...buttonProps, 'aria-label': text, title: text } };
};

const isScrollable = (element: HTMLElement): boolean => {
  const overflowY = getComputedStyle(element).overflowY;
  return (overflowY === 'auto' || overflowY === 'scroll') && element.scrollHeight > element.clientHeight;
};

/** The top of the line holding `index` inside the textarea's content, measured on a copy with the same text layout. */
const measureTextareaLineTop = (textArea: HTMLTextAreaElement, index: number): number => {
  const style = getComputedStyle(textArea);
  const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.5 || 20;
  const estimate = estimateMarkdownLineTop(textArea.value, index, lineHeight, Number.parseFloat(style.paddingTop) || 0);
  const document = textArea.ownerDocument;
  if (!document?.body || textArea.clientWidth === 0) return estimate;
  const mirror = document.createElement('div');
  for (const property of [
    'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth',
    'borderBottomWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight',
    'tabSize', 'textTransform', 'wordSpacing', 'textIndent',
  ] as const) {
    mirror.style[property] = style[property];
  }
  mirror.style.position = 'absolute';
  mirror.style.visibility = 'hidden';
  mirror.style.top = '0';
  mirror.style.left = '-9999px';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.overflowWrap = 'break-word';
  mirror.style.width = `${textArea.offsetWidth}px`;
  mirror.textContent = textArea.value.slice(0, index);
  const marker = document.createElement('span');
  marker.textContent = '\u200b';
  mirror.appendChild(marker);
  document.body.appendChild(mirror);
  const top = marker.offsetTop;
  mirror.remove();
  return Number.isFinite(top) ? top : estimate;
};

const revealTextareaRange = (frame: HTMLElement | null, from: number, to: number) => {
  const textArea = frame?.querySelector('textarea');
  if (!textArea) return;
  const range = clampMarkdownRange(textArea.value, from, to);
  textArea.focus({ preventScroll: true });
  textArea.setSelectionRange(range.from, range.to);
  const lineTop = measureTextareaLineTop(textArea, range.from);
  if (isScrollable(textArea)) {
    textArea.scrollTop = computeMarkdownRevealScrollTop(lineTop, textArea.clientHeight);
  } else {
    // the editor grows its textarea and scrolls an ancestor inside the frame
    for (let ancestor = textArea.parentElement; ancestor && frame?.contains(ancestor); ancestor = ancestor.parentElement) {
      if (!isScrollable(ancestor)) continue;
      const offset = textArea.getBoundingClientRect().top - ancestor.getBoundingClientRect().top + ancestor.scrollTop;
      ancestor.scrollTop = computeMarkdownRevealScrollTop(offset + lineTop, ancestor.clientHeight);
      break;
    }
  }
  frame?.scrollIntoView?.({ block: 'nearest' });
};

const preventDrop = (event: DragEvent<HTMLDivElement>) => event.preventDefault();

// a host's CSS reset takes the list markers of the preview away (Tailwind's preflight): its lists get them back, task
// lists stay bare; scoped to the preview (the toolbar is a list too)
const FRAME_CLASS =
  'overflow-hidden rounded-(--control-radius-multiline) border control-field transition-[background-color,border-color,box-shadow] hover:control-field-hover [&_.wmde-markdown_ol]:list-decimal [&_.wmde-markdown_ul]:list-disc [&_.wmde-markdown_ul.contains-task-list]:list-none';

/**
 * A markdown field: `@uiw/react-md-editor` (optional peer) in edit mode with a preview toggle, its preview sanitised
 * (raw HTML parsed, then GitHub's rules plus images; a single newline is a line break). The library loads after
 * hydration through a dynamic import: the server and the hydration render draw a skeleton of the same height, and a
 * host that never renders this block never loads the library. When the load fails (the peer is missing at run time,
 * a chunk did not arrive) the field falls back to a plain textarea on the same value, so editing never stops.
 */
export const MarkdownEditor = ({
  id,
  value,
  onChange,
  height = 8 * MARKDOWN_ROW_HEIGHT,
  placeholder,
  disabled,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  toolbar = 'full',
  headingLevels,
  ignoreDrops = false,
  onKeyDown,
  colorMode = 'auto',
  toolbarCommands,
  hiddenCommands,
  resolveUrl,
  directives,
  remarkDirective,
  ref,
  className,
}: MarkdownEditorProps) => {
  const { t } = useTranslate();
  const frameRef = useRef<HTMLDivElement>(null);
  const resolvedColorMode = useMarkdownColorMode(frameRef, colorMode);
  const state = useMarkdownLibrary();
  const library = state.status === 'ready' ? state.library : null;
  const pipeline = useMarkdownPreviewPipeline(library, resolveUrl, directives, remarkDirective);
  useImperativeHandle(
    ref,
    () => ({
      revealRange: (from: number, to: number) => revealTextareaRange(frameRef.current, from, to),
      focus: () => frameRef.current?.querySelector('textarea')?.focus(),
    }),
    []
  );
  const headingLevelsKey = normalizeMarkdownHeadingLevels(headingLevels).join(',');
  // one key while the host passes the same names (a new array each render does not rebuild the toolbar)
  const hiddenCommandsKey = hiddenCommands ? [...hiddenCommands].sort().join(',') : '';
  const commands = useMemo(() => {
    if (!library) return [];
    const own: MarkdownToolbarCommand[] = [];
    const translate = (command: MarkdownToolbarCommand) => toTranslatedCommand(command, translateToolbarLabel(command.name, t));
    const hidden = hiddenCommandsKey === '' ? undefined : hiddenCommandsKey.split(',');
    if (toolbar === 'minimal') {
      own.push(...withoutHiddenMarkdownCommands(library.toolbars.minimal, hidden).map(translate));
    } else {
      own.push(...withoutHiddenMarkdownCommands(library.toolbars.full, hidden).map(translate));
      for (const level of headingLevelsKey === '' ? [] : headingLevelsKey.split(',').map(Number)) {
        const command = library.toolbars.headings[level - 1];
        const headingLevel = level as MarkdownHeadingLevel;
        if (command) {
          own.push(
            toHeadingCommand(command, headingLevel, t('Heading %level%', { context: 'markdown-toolbar', replacements: { level: String(level) } }))
          );
        }
      }
    }
    if (!toolbarCommands || toolbarCommands.length === 0) return own;
    return [...own, ...toolbarCommands.map(toEditorCommand)];
  }, [library, toolbar, headingLevelsKey, hiddenCommandsKey, toolbarCommands, t]);

  const extraCommands = useMemo(() => {
    if (!library) return [];
    const extra = toolbar === 'minimal' ? library.toolbars.minimalExtra : library.toolbars.fullExtra;
    const hidden = hiddenCommandsKey === '' ? undefined : hiddenCommandsKey.split(',');
    return withoutHiddenMarkdownCommands(extra, hidden).map(command => toTranslatedCommand(command, translateToolbarLabel(command.name, t)));
  }, [library, toolbar, hiddenCommandsKey, t]);

  if (state.status === 'failed') {
    return (
      <div ref={frameRef} data-slot="markdown-editor" data-markdown-fallback="" className={cn('space-y-1', className)}>
        <Textarea
          id={id}
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid || undefined}
          onKeyDown={onKeyDown}
          className="font-mono"
          style={{ minHeight: height }}
        />
        <p className="text-xs text-muted-foreground">{t('The editor could not be loaded; edit the Markdown text directly.')}</p>
      </div>
    );
  }

  return (
    <div
      ref={frameRef}
      data-slot="markdown-editor"
      data-color-mode={resolvedColorMode}
      aria-busy={state.status === 'loading' || undefined}
      className={cn(
        FRAME_CLASS,
        FIELD_FOCUS_WITHIN_CLASS,
        ariaInvalid && 'border-destructive hover:border-destructive',
        disabled && 'pointer-events-none opacity-60',
        className
      )}
    >
      {state.status === 'loading' ? (
        <Skeleton className="w-full rounded-none" style={{ height }} />
      ) : (
        <state.library.Editor
          value={value}
          onChange={(next: string | undefined) => onChange(next ?? '')}
          height={height}
          style={MARKDOWN_EDITOR_ROOT_STYLE}
          preview="edit"
          commands={commands}
          extraCommands={extraCommands}
          previewOptions={{
            rehypePlugins: pipeline?.rehypePlugins ?? state.library.rehypePlugins,
            remarkPlugins: pipeline?.remarkPlugins ?? state.library.remarkPlugins,
            components: pipeline?.components,
            style: MARKDOWN_EDITOR_PREVIEW_STYLE,
          }}
          textareaProps={{
            id,
            placeholder,
            disabled,
            onKeyDown,
            'aria-label': ariaLabel,
            'aria-describedby': ariaDescribedBy,
            'aria-invalid': ariaInvalid || undefined,
          }}
          visibleDragbar={false}
          onDrop={ignoreDrops ? preventDrop : undefined}
        />
      )}
    </div>
  );
};
