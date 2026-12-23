'use client';

import { useRef } from 'react';

import { cn, Skeleton } from '../primitives/index.ts';
import type { MarkdownDirectiveComponents, MarkdownUrlResolver } from './markdownExtensions.ts';
import { MARKDOWN_PREVIEW_FRAME_CLASS, MARKDOWN_PREVIEW_ROOT_STYLE } from './markdownPreviewClasses.ts';
import { useMarkdownPreviewPipeline } from './useMarkdownPreviewPipeline.tsx';
import { type MarkdownColorMode, useMarkdownColorMode, useMarkdownLibrary } from './useMarkdownLibrary.ts';

export interface MarkdownPreviewProps {
  /** The markdown text. */
  source: string;
  /** The library's own colours: from the nearest `.dark` ancestor (`auto`, default) or fixed. */
  colorMode?: MarkdownColorMode;
  /**
   * The text is of unknown origin (a file somebody uploaded): raw HTML stays text, pictures are not loaded (their
   * description is shown), links keep `http(s):` / `mailto:` only and open in a new tab, and a newline is not a line
   * break (the text is a document, not a content field). Drawing it never contacts another host.
   */
  untrusted?: boolean;
  /**
   * Resolves addresses of the host's own schemes (`![Logo](asset:logo)`, `[Setup](doc:guides/setup)`) to a web or
   * relative URL, with an optional title; only addresses with a scheme other than `http(s):` reach it, its answer must
   * be `http(s):` or relative (anything else, and null, leave the address to the sanitiser, which drops it; a picture
   * without an address shows a placeholder: its description, title or `[Image]`). Ignored with `untrusted`.
   */
  resolveUrl?: MarkdownUrlResolver;
  /**
   * Components of inline directives by name (`:note[content]{level="high"}`, parsed by `remarkDirective`): the
   * content stays markdown, the attributes are strings. Unknown names, block directives and every directive without
   * `remarkDirective` stay their source text. Ignored with `untrusted`.
   */
  directives?: MarkdownDirectiveComponents;
  /**
   * The directive syntax: the default export of `remark-directive` (`^4`), imported by the host (`import remarkDirective
   * from 'remark-directive'`), so a host without directives never bundles it. Used only with `directives`.
   */
  remarkDirective?: unknown;
  className?: string;
}

/**
 * Read-only markdown with the editor's pipeline: raw HTML parsed, then sanitised (GitHub's rules plus images), a single
 * newline is a line break; inherits text colour and size; tables and code sit on the theme's card / muted surfaces
 * (`MARKDOWN_PREVIEW_ROOT_STYLE`). Loads after hydration (a one-line skeleton until then); when the library cannot be
 * loaded it shows the source as plain text (escaped by React, never as HTML). `untrusted` is the pipeline for a text of
 * unknown origin (see the prop).
 */
export const MarkdownPreview = ({
  source,
  colorMode = 'auto',
  untrusted = false,
  resolveUrl,
  directives,
  remarkDirective,
  className,
}: MarkdownPreviewProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const resolvedColorMode = useMarkdownColorMode(frameRef, colorMode);
  const state = useMarkdownLibrary();
  const pipeline = useMarkdownPreviewPipeline(
    state.status === 'ready' ? state.library : null,
    resolveUrl,
    directives,
    remarkDirective
  );
  return (
    <div
      ref={frameRef}
      data-slot="markdown-preview"
      data-color-mode={resolvedColorMode}
      aria-busy={state.status === 'loading' || undefined}
      // a host's CSS reset takes the list markers away (Tailwind's preflight): lists get them back, task lists stay bare;
      // a table wider than the preview scrolls sideways inside it instead of widening the page (a phone)
      className={cn(MARKDOWN_PREVIEW_FRAME_CLASS, className)}
    >
      {state.status === 'loading' && <Skeleton className="h-4 w-2/3" />}
      {state.status === 'failed' && <p className="whitespace-pre-wrap">{source}</p>}
      {state.status === 'ready' && untrusted && (
        <state.library.Preview
          source={source}
          rehypePlugins={state.library.untrusted.rehypePlugins}
          remarkPlugins={state.library.untrusted.remarkPlugins}
          urlTransform={state.library.untrusted.urlTransform}
          style={MARKDOWN_PREVIEW_ROOT_STYLE}
        />
      )}
      {state.status === 'ready' && !untrusted && pipeline && (
        <state.library.Preview
          source={source}
          rehypePlugins={pipeline.rehypePlugins}
          remarkPlugins={pipeline.remarkPlugins}
          components={pipeline.components}
          style={MARKDOWN_PREVIEW_ROOT_STYLE}
        />
      )}
    </div>
  );
};
