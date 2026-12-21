// The markdown entry: a default editor and preview on the optional peers `@uiw/react-md-editor` and `rehype-sanitize`
// (`remark-directive` for the host's directives), loaded after hydration through a dynamic import (no `next/*`); the
// `renderEditor` slot of ./translations stays.
export { MARKDOWN_ROW_HEIGHT, MarkdownEditor, type MarkdownEditorHandle, type MarkdownEditorProps } from './MarkdownEditor.tsx';
export {
  clampMarkdownRange,
  computeMarkdownRevealScrollTop,
  estimateMarkdownLineTop,
  executeMarkdownEditorCommand,
  extendMarkdownSanitizeSchemaForDirectives,
  hasOwnMarkdownUrlScheme,
  isPermittedResolvedMarkdownUrl,
  MARKDOWN_DIRECTIVE_PROPERTIES,
  MARKDOWN_DIRECTIVE_TAG_NAME,
  type MarkdownDirectiveComponents,
  type MarkdownDirectiveProps,
  type MarkdownEditorCommand,
  type MarkdownEditorCommandEdit,
  type MarkdownEditorCommandResult,
  type MarkdownEditorCurrentState,
  type MarkdownEditorSelection,
  type MarkdownResolvedUrl,
  type MarkdownUrlResolver,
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
  extendMarkdownSanitizeSchema,
  MARKDOWN_IMAGE_ATTRIBUTES,
  type MarkdownSanitizeSchema,
  rehypeOutsideLinks,
  remarkLineBreaks,
  remarkUntrustedContent,
  restrictMarkdownSanitizeSchema,
  UNTRUSTED_MARKDOWN_REMOVED_TAGS,
  untrustedMarkdownUrl,
} from './markdownPipeline.ts';
export { type MarkdownColorMode, type MarkdownLibraryState, useMarkdownLibrary } from './useMarkdownLibrary.ts';
