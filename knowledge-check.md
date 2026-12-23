# Knowledge check 0.30.2

Version: 0.30.2
Since: v0.30.1

## Changelog entries

- `./markdown`: the lines of `MarkdownEditor` and `MarkdownPreview` are visible in light mode: the line under the editor's toolbar, the divider before its preview pane, the blockquote bar, the H1 / H2 underline, `hr` and the table borders now use `field-edge` (the field's own edge, foreground with its alpha baked in) instead of `border`. The `border` hairline nearly matched a light field fill (about 1.1–1.2 : 1) and vanished; `field-edge` reaches about 2 : 1 on the card and the field tint in light and about 2.5 : 1 in dark. A host that themed these lines through `--color-border` sets `--field-edge` instead. A `MarkdownPreview` outside a field (on a card) also draws its table grid, blockquote bar and heading underlines in `field-edge`: visibly heavier than the former `border` hairline. — README › "Markdown: the host's extensions" › Colours (every line in `field-edge`, host changes it through `--color-field-edge`); STANDARDS.md § 19 › Markdown fields (`field-edge` lines); skill `ddd-admin-ui-specialist` (markdown topic row: lines in `field-edge`). Token: `field-edge` is a required themed role in `tokens.json` (checked by `scripts/check-tokens.mjs`), so every host already defines `--field-edge`. Code: `MARKDOWN_THEME_COLOR_VARIABLES`, `MARKDOWN_EDITOR_ROOT_STYLE` in `src/markdown/markdownPreviewClasses.ts` (internal, not exported).

## New symbols

None: no public symbol is new since v0.30.1.

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated in this pass (markdown topic row names lines in `field-edge`); description unchanged — it already routes the markdown editor and preview.
- References and READMEs updated: README.md › Markdown › Colours and STANDARDS.md § 19 (with the change); CHANGELOG entry completed in this pass with the host-visible effect on a standalone `MarkdownPreview` (heavier table grid).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): nothing left — no doc still names `border` for the markdown lines or the editor's inner ring (the 0.30.1 changelog entry stays as history); no symbol renamed or removed.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Table borders and the toolbar line of the admin markdown editor vanish in light mode — which token draws them?" → `ddd-admin-ui-specialist` (markdown row → README › Colours: `field-edge`).
  - "We recoloured markdown table lines via --color-border and it stopped working after the update" → `ddd-admin-ui-specialist` (set `--field-edge`; CHANGELOG 0.30.2).
