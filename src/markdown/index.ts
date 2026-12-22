// The markdown entry: a default editor and preview on the optional peers `@uiw/react-md-editor` and `rehype-sanitize`,
// loaded after hydration through a dynamic import (no `next/*`); the `renderEditor` slot of ./translations stays.
export { MARKDOWN_ROW_HEIGHT, MarkdownEditor, type MarkdownEditorHandle, type MarkdownEditorProps } from './MarkdownEditor.tsx';
export {
  clampMarkdownRange,
  computeMarkdownRevealScrollTop,
  DEFAULT_MARKDOWN_HEADING_LEVELS,
  decideMarkdownFocusAfterCommand,
  estimateMarkdownLineTop,
  executeMarkdownEditorCommand,
  extendMarkdownSanitizeSchemaForDirectives,
  hasOwnMarkdownUrlScheme,
  isPermittedResolvedMarkdownUrl,
  MARKDOWN_DIRECTIVE_PROPERTIES,
  MARKDOWN_DIRECTIVE_TAG_NAME,
  MARKDOWN_FOCUS_WATCH_INTERVAL_MS,
  MARKDOWN_FOCUS_WATCH_MS,
  MARKDOWN_TOOLBAR_SHORTCUTS,
  type MarkdownDirectiveComponents,
  type MarkdownDirectiveProps,
  type MarkdownEditorCommand,
  type MarkdownEditorCommandEdit,
  type MarkdownEditorCommandResult,
  type MarkdownEditorCurrentState,
  type MarkdownEditorSelection,
  type MarkdownFocusWatchState,
  type MarkdownHeadingLevel,
  type MarkdownResolvedUrl,
  type MarkdownUrlResolver,
  normalizeMarkdownHeadingLevels,
  parseMarkdownDirectiveAttributes,
  remarkMarkdownDirectives,
  remarkResolveMarkdownUrls,
  resolveMarkdownCommandRange,
} from './markdownExtensions.ts';
export { type MarkdownPreviewPipeline, useMarkdownPreviewPipeline } from './useMarkdownPreviewPipeline.tsx';
export { MarkdownPreview, type MarkdownPreviewProps } from './MarkdownPreview.tsx';
export { renderMarkdownEditor, type RenderMarkdownEditorOptions } from './renderMarkdownEditor.tsx';
export { loadMarkdownLibrary, type MarkdownLibrary, type MarkdownToolbarCommand } from './loadMarkdownLibrary.ts';
export {
  describePictureWithoutSource,
  extendMarkdownSanitizeSchema,
  isOutsideMarkdownLink,
  MARKDOWN_IMAGE_ATTRIBUTES,
  MARKDOWN_IMAGE_PLACEHOLDER_CLASS,
  MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK,
  type MarkdownSanitizeSchema,
  rehypeOtherOriginLinks,
  rehypeOutsideLinks,
  rehypePicturesWithoutSource,
  remarkLineBreaks,
  remarkUntrustedContent,
  restrictMarkdownSanitizeSchema,
  UNTRUSTED_MARKDOWN_REMOVED_TAGS,
  untrustedMarkdownUrl,
} from './markdownPipeline.ts';
export { type MarkdownColorMode, type MarkdownLibraryState, useMarkdownLibrary } from './useMarkdownLibrary.ts';
