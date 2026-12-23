# Knowledge check 0.30.1

Version: 0.30.1
Since: v0.30.0

## Changelog entries

- `./markdown`: `MarkdownPreview` draws tables, table headers and rows, inline code and code blocks (`pre`) on the theme's surfaces in light and dark: rows on `card`, even rows, code blocks and inline code on `muted`, borders `border`, text `foreground` / `muted-foreground`. Before, the preview library's own palette applied, which in dark mode put tables and code blocks on a near-black ground (`#0d1117` / `#161b22`) instead of the card. The variables are set inline on the library's root, so they hold against the library's unlayered stylesheet whatever the host's CSS order; syntax colours of highlighted code stay the library's. The scrolling wide tables of 0.30.0 are unchanged. — README › "Markdown: the host's extensions" › Colours; STANDARDS.md § 19 › Markdown fields; skill `ddd-admin-ui-specialist` (markdown topic row). Code: `MARKDOWN_PREVIEW_ROOT_STYLE` in `src/markdown/markdownPreviewClasses.ts` (internal, not exported).
- `./markdown`: `MarkdownEditor` takes the same theme colours on the editor and in its preview pane (tables, code, borders, text). The editor no longer paints the library's canvas over the field (white in light, near-black in dark): its background is transparent, so the field's fill shows as in every other package field, in light too; the inner ring and the toolbar separator use `border`. The preview pane keeps the editor's text size. — same places (README › Colours names the editor and its preview pane, the transparent editor background and that neither component takes `style` / `previewOptions`). Code: `MARKDOWN_EDITOR_ROOT_STYLE`, `MARKDOWN_EDITOR_PREVIEW_STYLE` (internal).

## New symbols

None: no public symbol is new since v0.30.0.

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (markdown topic row: table and code colours, change through theme tokens); description unchanged — it already routes the package's markdown editor and preview.
- References and READMEs updated: README.md (markdown › new "Colours" bullet: theme roles, inline binding, host changes colours via theme tokens, no `style` / `previewOptions` prop, `className` on the frame); STANDARDS.md § 19 (no host colour overrides on the library's classes). The change itself shipped without a doc delta; added in this pass. CHANGELOG states the light-mode change of the editor ("in light too") and the preview ("in light and dark").
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): nothing stale — no doc described the library's GitHub palette or advised host colour CSS for tables/code; no symbol renamed or removed; the new constants are internal (not exported from `./markdown`).
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Tables and code blocks in the admin markdown preview are near-black in dark mode — how do I make them use our card colour?" → `ddd-admin-ui-specialist` (markdown row → README › Colours: built in since 0.30.1, change via theme tokens).
  - "The markdown editor field is white over our field fill in light mode; can I pass a style to it?" → `ddd-admin-ui-specialist` (no `style` / `previewOptions` prop; editor background transparent, theme tokens).
