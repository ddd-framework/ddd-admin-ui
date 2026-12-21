'use client';
import { type ReactNode, useMemo } from 'react';
import type { MarkdownLibrary } from './loadMarkdownLibrary.ts';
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

/**
 * The trusted preview's pipeline: the library's own plugins, then the host's URL resolver and its directives (parsed by
 * the `remark-directive` plugin the host passes; without it the directives stay text). Without either it is the
 * library's pipeline unchanged. A text of unknown origin never uses this (see `MarkdownPreview`).
 */
export const useMarkdownPreviewPipeline = (
  library: MarkdownLibrary | null,
  resolveUrl: MarkdownUrlResolver | undefined,
  directives: MarkdownDirectiveComponents | undefined,
  remarkDirective?: unknown
): MarkdownPreviewPipeline | null => {
  const directiveNames = useMemo(() => Object.keys(directives ?? {}).sort(), [directives]);
  const directiveKey = directiveNames.join('\u0000');
  // biome-ignore lint/correctness/useExhaustiveDependencies: the names, not the object identity, change the plugins
  return useMemo(() => {
    if (!library) return null;
    const withDirectives = directiveNames.length > 0 && typeof remarkDirective === 'function';
    const remarkPlugins: unknown[] = [...library.remarkPlugins];
    if (withDirectives) remarkPlugins.push(remarkDirective, [remarkMarkdownDirectives, directiveNames]);
    if (resolveUrl) remarkPlugins.push([remarkResolveMarkdownUrls, resolveUrl]);
    const components = withDirectives
      ? {
          [MARKDOWN_DIRECTIVE_TAG_NAME]: (props: DirectiveElementProps) => {
            const name = typeof props['data-directive-name'] === 'string' ? props['data-directive-name'] : '';
            const Directive = directives?.[name];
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
      rehypePlugins: withDirectives ? library.rehypePluginsWithDirectives : library.rehypePlugins,
      components,
    };
  }, [library, resolveUrl, directiveKey, directives, remarkDirective]);
};
