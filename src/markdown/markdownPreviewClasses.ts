/**
 * Classes of the `MarkdownPreview` frame. Lists get their markers back after a host's CSS reset (task lists stay
 * bare); a table is a block of at most the preview's width that scrolls sideways, so a wide table never widens the page
 * on a phone (a table narrower than the preview looks as before).
 */
export const MARKDOWN_PREVIEW_FRAME_CLASS =
  'min-w-0 break-words [&_ol]:list-decimal [&_ul]:list-disc [&_ul.contains-task-list]:list-none [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto';

/**
 * The markdown library's colour variables (GitHub's palette: near-black `#0d1117` / `#161b22` table rows and code
 * blocks in dark mode) bound to the theme roles, light and dark: table rows on `card`; even rows, code blocks (`pre`)
 * and inline code on `muted`; every line (table cells and rows, the blockquote bar, the underline of H1 / H2, `hr`) in
 * `field-edge`, the field's own edge (foreground with its alpha baked in, about 2 : 1 on any fill): `border` is a
 * hairline for surfaces and nearly vanishes on a light field fill; text `foreground` / `muted-foreground`. Set inline on
 * the library's elements, because its stylesheet is unlayered and outranks every utility class of a host's Tailwind
 * layers. Syntax colours of highlighted code stay the library's.
 */
export const MARKDOWN_THEME_COLOR_VARIABLES: Readonly<Record<string, string>> = Object.freeze({
  '--color-canvas-default': 'var(--color-card)',
  '--color-canvas-subtle': 'var(--color-muted)',
  '--color-neutral-muted': 'var(--color-muted)',
  '--color-border-default': 'var(--color-field-edge)',
  '--color-border-muted': 'var(--color-field-edge)',
  '--color-fg-default': 'var(--color-foreground)',
  '--color-fg-muted': 'var(--color-muted-foreground)',
});

/**
 * Inline style of `MarkdownPreview`'s library root (`.wmde-markdown`): no own background, the frame's text colour and
 * size, the theme's colours.
 */
export const MARKDOWN_PREVIEW_ROOT_STYLE: Readonly<Record<string, string>> = Object.freeze({
  background: 'transparent',
  color: 'inherit',
  fontSize: 'inherit',
  ...MARKDOWN_THEME_COLOR_VARIABLES,
});

/**
 * Inline style of `MarkdownEditor`'s library root (`.w-md-editor`): the theme's colours for toolbar, text and preview,
 * no own background (the library painted `--color-canvas-default`: white in light, near-black in dark, over the field),
 * so the field's fill (`control-field`) shows; the line under the toolbar, the divider before the preview pane and the
 * toolbar separators in `field-edge`, the colour of the field's own edge.
 */
export const MARKDOWN_EDITOR_ROOT_STYLE: Readonly<Record<string, string>> = Object.freeze({
  ...MARKDOWN_THEME_COLOR_VARIABLES,
  '--md-editor-background-color': 'transparent',
  '--md-editor-box-shadow-color': 'var(--color-field-edge)',
});

/**
 * Inline style of the preview pane's library root inside `MarkdownEditor` (`previewOptions.style`): the library declares
 * its colour variables again on that element, so they are bound there too; no own background (the field's fill shows),
 * the editor's text size kept.
 */
export const MARKDOWN_EDITOR_PREVIEW_STYLE: Readonly<Record<string, string>> = Object.freeze({
  background: 'transparent',
  ...MARKDOWN_THEME_COLOR_VARIABLES,
});
