'use client';
import { type ReactNode, useMemo, useRef } from 'react';
import { useTranslate } from '../i18n/index.ts';
import type { MarkdownLibrary } from './loadMarkdownLibrary.ts';
import { rehypePicturesWithoutSource } from './markdownPipeline.ts';
import {
  MARKDOWN_DIRECTIVE_TAG_NAME,
  type MarkdownDirectiveComponents,
  type MarkdownUrlResolver,
  parseMarkdownDirectiveAttributes,
  remarkMarkdownDirectives,
  remarkResolveMarkdownUrls,
} from './markdownExtensions.ts';

/** The plugins and components of a trusted preview with the host's extensions. */
export interface MarkdownPreviewPipeline {
  remarkPlugins: readonly unknown[];
  rehypePlugins: readonly unknown[];
  // biome-ignore lint/suspicious/noExplicitAny: react-markdown's component map
  components: Record<string, any> | undefined;
}

interface DirectiveElementProps {
  children?: ReactNode;
  'data-directive-name'?: unknown;
  'data-directive-attributes'?: unknown;
}

/** The library's rehype plugins with the placeholder of a picture without an address in the active language. */
const withPicturePlaceholderWord = (plugins: readonly unknown[], word: string): unknown[] =>
  plugins.map(plugin => (plugin === rehypePicturesWithoutSource ? [rehypePicturesWithoutSource, word] : plugin));

/**
 * The trusted preview's pipeline: the library's own plugins, then the host's URL resolver and its directives (parsed by
 * the `remark-directive` plugin the host passes; without it the directives stay text). Without either it is the
 * library's pipeline, only the placeholder of a picture without an address speaks the active language. A text of unknown origin never uses this (see `MarkdownPreview`).
 */
export const useMarkdownPreviewPipeline = (
  library: MarkdownLibrary | null,
  resolveUrl: MarkdownUrlResolver | undefined,
  directives: MarkdownDirectiveComponents | undefined,
  remarkDirective?: unknown
): MarkdownPreviewPipeline | null => {
  // The latest resolver and components are read through refs: an inline `directives={{…}}` or `resolveUrl={…}` gives a
  // new identity on every render, which must neither rebuild the plugins nor remount the host's directive components.
  const resolveUrlRef = useRef(resolveUrl);
  resolveUrlRef.current = resolveUrl;
  const directivesRef = useRef(directives);
  directivesRef.current = directives;
  const directiveKey = Object.keys(directives ?? {}).sort().join('\u0000');
  const hasResolveUrl = resolveUrl !== undefined;
  const { t } = useTranslate();
  const pictureWord = t('Image', { context: 'markdown-image-placeholder' });
  return useMemo(() => {
    if (!library) return null;
    const directiveNames = directiveKey === '' ? [] : directiveKey.split('\u0000');
    const withDirectives = directiveNames.length > 0 && typeof remarkDirective === 'function';
    const remarkPlugins: unknown[] = [...library.remarkPlugins];
    if (withDirectives) remarkPlugins.push(remarkDirective, [remarkMarkdownDirectives, directiveNames]);
    if (hasResolveUrl) {
      const resolveLatestUrl: MarkdownUrlResolver = (url, kind) => resolveUrlRef.current?.(url, kind) ?? null;
      remarkPlugins.push([remarkResolveMarkdownUrls, resolveLatestUrl]);
    }
    const components = withDirectives
      ? {
          [MARKDOWN_DIRECTIVE_TAG_NAME]: (props: DirectiveElementProps) => {
            const name = typeof props['data-directive-name'] === 'string' ? props['data-directive-name'] : '';
            const Directive = directivesRef.current?.[name];
            if (!Directive) return <>{props.children}</>;
            return (
              <Directive name={name} attributes={parseMarkdownDirectiveAttributes(props['data-directive-attributes'])}>
                {props.children}
              </Directive>
            );
          },
        }
      : undefined;
    return {
      remarkPlugins,
      rehypePlugins: withPicturePlaceholderWord(withDirectives ? library.rehypePluginsWithDirectives : library.rehypePlugins, pictureWord),
      components,
    };
  }, [library, hasResolveUrl, directiveKey, remarkDirective, pictureWord]);
};
