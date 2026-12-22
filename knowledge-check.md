# Knowledge check 0.28.1

Version: 0.28.1
Since: v0.28.0

## Changelog entries

- **Markdown editor: four findings of the first host integration** (`./markdown`, no host change needed). - A picture left without an address and without a description (`![](medium:x "Text")` whose `resolveUrl` answered null) shows a muted placeholder with its title, else the translated word `[Image]` (key `Image`, context `markdown-image-placeholder`); before, nothing. `rehypePicturesWithoutSource` takes the word as an option (`[rehypePicturesWithoutSource, 'Bild']`, default `MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK`); new `describePictureWithoutSource()`. A host wrapper for this can go. - The lists of the editor's preview keep their bullets and numbers under Tailwind's preflight (as `MarkdownPreview` already did). - The tooltips and accessible names of the editor's own toolbar buttons are package texts (context `markdown-toolbar`: `Bold`, `Italic`, `Strikethrough`, `Link`, `Image`, `Bulleted list`, `Numbered list`, `Checklist`, `Code`, `Code block`, `Quote`, `Horizontal line`, `Edit`, `Edit and preview`, `Preview`) followed by the shortcut (`MARKDOWN_TOOLBAR_SHORTCUTS`); before, fixed English (`Add bold text (ctrl + b)`). - A host command that cancels (null) or fails gives the focus back to the text with the selection of the start; before, it stayed on the toolbar button. A host's own focus before opening its dialog can go. — README › "Markdown: the host's extensions" (the `resolveUrl` bullet: description, else title, else the translated `[Image]`, `describePictureWithoutSource()`, `MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK`, key `Image` in context `markdown-image-placeholder`; the bullets **Toolbar texts** (the 15 keys of context `markdown-toolbar`, `MARKDOWN_TOOLBAR_SHORTCUTS`), **Lists** (editor preview and `MarkdownPreview`, task lists bare), **Focus after a command** (cancel and failure give the focus back with the selection of the start), and the last bullet (`useMarkdownPreviewPipeline` translates the placeholder word; a host taking `MarkdownLibrary.rehypePlugins` directly passes `[rehypePicturesWithoutSource, word]`)); SKILL.md › task table row "which heading buttons the markdown toolbar offers; an unresolved picture (also without alt text), outside links, focus after a command's dialog or its cancel, translated toolbar tooltips, list bullets in the preview"; STANDARDS.md § 19 › Markdown fields (no own placeholder, no deferred focus also for a cancel, no own list styles, toolbar tooltips are package texts); i18n-keys.json and i18n/hints.json carry the 16 new keys; checked against `markdownPipeline.ts`, `MarkdownEditor.tsx`, `useMarkdownPreviewPipeline.tsx`, `MarkdownPreview.tsx`, `loadMarkdownLibrary.ts`, `markdownExtensions.ts` (`executeMarkdownEditorCommand()`), the command names and shortcuts of `@uiw/react-md-editor` and `markdownPipeline.test.ts`

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK` | src/markdown/index.ts | README.md |
| `MARKDOWN_TOOLBAR_SHORTCUTS` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `describePictureWithoutSource` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.28.0..HEAD`: `33f2404` fix(markdown)
  placeholder for pictures without alt text, list markers, translated toolbar, focus after a cancel. Read the
  `## Unreleased` entry and the net diff (markdown pipeline and its test, editor, preview pipeline hook, extensions,
  index exports, i18n keys and hints, README, SKILL.md, STANDARDS.md).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated by the change (task table
  row); no new skill. The description already routes these questions ("markdown (toolbar commands, heading buttons,
  own URL schemes, …)", "a markdown host dialog"); not changed, it stays under the 1,024-character limit.
- References and READMEs updated: README › "Markdown: the host's extensions" and STANDARDS.md § 19 (by the change).
  This pass changed: README **Toolbar texts** said "(`MARKDOWN_TOOLBAR_SHORTCUTS`; ⌘ on a Mac)", which reads as if the
  tooltip showed ⌘ and as if every shortcut were ⌘ on a Mac; the tooltip always writes `Ctrl` as the constant does,
  and strikethrough and the three list commands are plain `ctrl+shift+…` in the library (not `ctrlcmd`), so they stay
  Ctrl on a Mac; the bullet now says so. README last bullet: added that `useMarkdownPreviewPipeline` translates the
  placeholder word, while `MarkdownLibrary.rehypePlugins` taken directly (a host's own renderer) says the English
  `[Image]` until the host passes `[rehypePicturesWithoutSource, word]`. README **Focus after a command**: a stray line
  break reflowed. STANDARDS.md § 19: "draws an unresolved picture as its description" now names the title and the
  translated `[Image]`. README claims checked against the code: `describePictureWithoutSource()` trims, prefers `alt`,
  then `title`, then `[fallback]`, empty only for an empty fallback (tested); the editor and a trusted
  `MarkdownPreview` both go through `useMarkdownPreviewPipeline`, which swaps the plugin for `[plugin, t('Image',
  { context: 'markdown-image-placeholder' })]`; untrusted previews are unchanged (no picture loaded, description
  shown); the list classes are scoped to `.wmde-markdown` in the editor frame (the toolbar list keeps no markers);
  the 15 translated names match the `@uiw/react-md-editor` command names (`unordered-list`, `checked-list`, `codeBlock`,
  `hr`, `edit`, `live`, `preview`, …) and the shortcut texts match its `shortcuts`; heading buttons keep their own label
  without a shortcut text (unchanged); `executeMarkdownEditorCommand()` answers null for a cancel, a throw and a text
  field gone, and the editor then refocuses the text with `selection.from`..`selection.to` and starts the focus watch.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): no symbol removed or
  renamed; `rehypePicturesWithoutSource` gained an optional argument (default unchanged in kind). Searched README,
  STANDARDS.md, the skill and CHANGELOG for "nothing without", "not at all without", "Add bold text" and English toolbar
  texts: README's old "(nothing without a description)" was already replaced by the change; the 0.28.0 CHANGELOG entry
  stays history. The three code docblocks that still said "its description" (`loadMarkdownLibrary.ts`, `MarkdownPreview resolveUrl`)
  and "the editor takes ⌘ on a Mac for Ctrl" (`MARKDOWN_TOOLBAR_SHORTCUTS`) were corrected before the tag. No other package's docs describe
  the editor's toolbar or the placeholder.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added; translations go through
  the package's own `useTranslate` / text manifest (context keys with hints), no own i18n mechanism; CSS through
  Tailwind classes on the existing frame. Untrusted input: the placeholder is a text node (description, title or the
  word), never HTML; it runs after the sanitiser on the trusted path only.
- Trigger questions (1–2 per feature, a fresh session picks the right skill): see the table below.

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| Our markdown preview shows nothing for `![](medium:x "Cover")` when the medium cannot be resolved; how do we show a placeholder instead of an empty spot? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| The placeholder of an unresolved picture in our own markdown renderer says "[Image]" in English; how do we get it in German? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| In the markdown editor's preview, bullet and numbered lists show no bullets or numbers (Tailwind preflight); what do we add? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| The markdown toolbar tooltips are English ("Add bold text (ctrl + b)") in our German admin; how do we translate them? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| When the user cancels our toolbar button's picker dialog, the focus stays on the toolbar button instead of the markdown text; how do we fix it? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
