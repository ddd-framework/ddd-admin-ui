# Knowledge check 0.28.0

Version: 0.28.0
Since: v0.27.0

## Changelog entries

- **Markdown editor and preview fixes from the first host integration** (`./markdown`). - A picture left without an address (the host's `resolveUrl` answered null, the sanitiser dropped the address) is drawn as its description in a muted placeholder (`rehypePicturesWithoutSource`, `MARKDOWN_IMAGE_PLACEHOLDER_CLASS`), or not at all without one; before, a broken `<img>` without `src`. It runs after the sanitiser, independent of the remark plugins: a host plugin that wraps `remark-directive` for this can go. - Links of the editor's preview and of a trusted `MarkdownPreview` to another origin open in a new tab with `rel="noopener noreferrer"` (`rehypeOtherOriginLinks`, `isOutsideMarkdownLink()`); before, a click left the editor and lost unsaved input. A protocol-relative `//host/…` link counts as the host it names. Same-origin and relative links, anchors and `mailto:` stay in the tab. - The focus stays in the text after a host command answered, also when a package dialog was open in between: a package dialog (`DialogContent`, `FormDialog`, `useConfirm`) returns the focus on close only while nobody else holds it, and the editor puts it back for a short while when a dialog returns it to the toolbar or the body (`decideMarkdownFocusAfterCommand()`, `MarkdownFocusWatchState`, `MARKDOWN_FOCUS_WATCH_MS`, `MARKDOWN_FOCUS_WATCH_INTERVAL_MS`). A host's deferred focus is no longer needed. - The heading buttons of the `full` toolbar are `H1`, `H2`, `H3` the size of the other icons, labelled through the package's texts (new key `Heading %level%`, context `markdown-toolbar`); before, large English texts that wrapped the toolbar. New `MarkdownEditor headingLevels` (`MarkdownHeadingLevel[]`, default `DEFAULT_MARKDOWN_HEADING_LEVELS`, `[]` for none; `normalizeMarkdownHeadingLevels()`). - **Breaking:** `MarkdownLibrary.toolbars.full` no longer holds the heading commands; they are `MarkdownLibrary.toolbars.headings` (levels 1 to 6, index 0 = level 1). **Host action:** a host that passes `toolbars.full` (from `loadMarkdownLibrary()` or `useMarkdownLibrary()`) to its own editor appends the levels it wants, for the old toolbar `[...library.toolbars.full, ...library.toolbars.headings.slice(0, 3)]`. A host that uses `MarkdownEditor` / `renderMarkdownEditor` changes nothing: the `full` toolbar still offers levels 1 to 3, now as the compact `H1` to `H3` buttons (`headingLevels` to choose others). — README › "Markdown: the host's extensions" (the `resolveUrl` bullet: a picture left without an address shows its description, `rehypePicturesWithoutSource`, `MARKDOWN_IMAGE_PLACEHOLDER_CLASS`; new bullets **Links** (`rehypeOtherOriginLinks`, `isOutsideMarkdownLink()`, protocol-relative and backslash spellings, untrusted previews keep `rehypeOutsideLinks`), **Focus after a command** (`decideMarkdownFocusAfterCommand()`, `MarkdownFocusWatchState`, `MARKDOWN_FOCUS_WATCH_MS`, `MARKDOWN_FOCUS_WATCH_INTERVAL_MS`, package dialogs return the focus only while it is free), **`headingLevels`** (`MarkdownHeadingLevel`, `DEFAULT_MARKDOWN_HEADING_LEVELS`, `normalizeMarkdownHeadingLevels()`, `MarkdownLibrary.toolbars.headings`, `toolbars.full` holds no heading)); SKILL.md › task table row "which heading buttons the markdown toolbar offers; an unresolved picture, outside links, focus after a command's dialog" and the description ("heading buttons" in the markdown list, "a markdown host dialog" trigger); STANDARDS.md § 19 › Markdown fields (the package draws unresolved pictures, opens other-origin links in a new tab, keeps the focus; `headingLevels` chooses the buttons); the breaking change has its host action in CHANGELOG; checked against `markdownPipeline.ts`, `MarkdownEditor.tsx`, `loadMarkdownLibrary.ts`, `markdownExtensions.ts`, `dialog.tsx`, `dialogFocus.ts`, `FormDialog.tsx`, `confirmDialogView.tsx` and their tests

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `DEFAULT_MARKDOWN_HEADING_LEVELS` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `MARKDOWN_FOCUS_WATCH_INTERVAL_MS` | src/markdown/index.ts | README.md |
| `MARKDOWN_FOCUS_WATCH_MS` | src/markdown/index.ts | README.md |
| `MARKDOWN_IMAGE_PLACEHOLDER_CLASS` | src/markdown/index.ts | README.md |
| `MarkdownFocusWatchState` | src/markdown/index.ts | README.md |
| `MarkdownHeadingLevel` | src/markdown/index.ts | README.md |
| `decideMarkdownFocusAfterCommand` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `isOutsideMarkdownLink` | src/markdown/index.ts | README.md |
| `normalizeMarkdownHeadingLevels` | src/markdown/index.ts | README.md |
| `rehypeOtherOriginLinks` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `rehypePicturesWithoutSource` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.27.0..HEAD`: `9630eeb` fix(markdown)
  unresolved pictures, outside links, focus after a command dialog, compact heading buttons; `e27071f` docs(markdown).
  Read the `## Unreleased` entry and the net diff (markdown pipeline, editor, library loader, extensions, the dialog
  focus rule in `DialogContent`, `FormDialog` and the confirm dialog, i18n key and hint, tests, README, SKILL.md,
  STANDARDS.md).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated by the change (task table
  row); no new skill. The description did not name the heading buttons; this pass changed the markdown list to
  "markdown (toolbar commands, heading buttons, own URL schemes, inline directives, revealRange)", 1,016 characters
  (limit 1,024; double-quoted, it holds colon-space; no hash character). The trigger "a markdown host dialog" covers the
  focus fix.
- References and READMEs updated: README › "Markdown: the host's extensions" (by the change; this pass added to the
  **Links** bullet that a protocol-relative `//host/…` link and its backslash spellings count as the host they name,
  that `mailto:` / `tel:` stay, and that untrusted previews keep `rehypeOutsideLinks`); STANDARDS.md § 19 (by the
  change); CHANGELOG entry: the breaking change is marked **Breaking** with a **Host action** line (append
  `toolbars.headings` to an own `toolbars.full`, `MarkdownEditor` hosts change nothing) by this pass. README claims
  checked against the code: the placeholder runs after the sanitiser in both trusted rehype lists, a whitespace-only
  description draws nothing; other-origin links get `target="_blank"` and `rel="noopener noreferrer"`; `DialogContent`
  prevents Radix' focus return when something else holds the focus, `FormDialog` and the confirm dialog use the same
  rule; the watch ends after `MARKDOWN_FOCUS_WATCH_MS`, on a focus moved elsewhere, and on unmount; `headingLevels`
  is ignored by the `minimal` toolbar; the heading shortcuts are the library's `ctrlcmd+<level>`.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): no public symbol
  removed or renamed; `MarkdownLibrary.toolbars.full` lost the heading commands (named in the CHANGELOG as breaking,
  README says "`toolbars.full` holds no heading"). No doc of this repository said the headings are part of `full`
  (searched README, STANDARDS.md, the skill and its references for `title1`, `toolbars.full`, heading mentions). The
  `MarkdownPreview resolveUrl` and `MarkdownUrlResolver` docblocks name the placeholder. No other package's docs
  describe the editor's toolbar.
- Bugs found by this pass and fixed with tests: `isOutsideMarkdownLink()` let a protocol-relative link
  (`//www.example.org/x`, also `/\host` and `\\host`, which the browser reads the same) stay in the tab although it
  leaves the page, because only `http(s)://` addresses were looked at; it now resolves the address against the page
  origin as the browser does (tests in `markdownPipeline.test.ts`). The focus watch kept no handle per text field: a
  second command within the window ran a second watch that could restore the first command's selection; a newer watch
  now ends the older one, and the selection a restore puts back follows the text field while it holds the focus.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added. Untrusted input: the
  untrusted pipeline is unchanged (`rehypeOutsideLinks`, no picture); the two new rehype plugins run after the
  sanitiser on the trusted path and only add `target` / `rel` or replace an `img` by a text span (the description
  as a text node, never HTML).
- Checked: `pnpm typecheck` clean; `pnpm test` all pass; `pnpm build`, the i18n manifest check and `check-package`
  ok; `ddd-knowledge-check check` and `release` on a scratch copy with the version 0.28.0 green.

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| In our admin markdown preview, pictures whose `asset:` address we cannot resolve show as a broken image icon; how do we show their alt text instead? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| A link in the markdown editor's preview navigates the admin away and the unsaved text is lost; how do we make outside links open in a new tab? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| After our toolbar button's picker dialog closes, the cursor is no longer in the markdown text; the focus lands on the toolbar button. How do we fix that? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| The markdown editor toolbar shows huge "Heading 1/2/3" texts that wrap; we only want H2 and H3 buttons. How? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| We build our own editor from `loadMarkdownLibrary().toolbars.full` and after updating the heading buttons are gone; what changed? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
