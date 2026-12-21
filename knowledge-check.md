# Knowledge check 0.27.0

Version: 0.27.0
Since: v0.26.1

## Changelog entries

- **The host's own markdown notation in `./markdown`** (additive). Nothing changes for a host that passes none of the new props; `untrusted` previews ignore all of them. - `MarkdownEditor toolbarCommands` (`MarkdownEditorCommand`: `id`, `icon`, `label`, `run`): host buttons after the editor's own, in both toolbars. `run` gets a `MarkdownEditorSelection` and answers a `MarkdownEditorCommandResult` (or null to cancel), also async, so the host can open a dialog in between; if the text changed meanwhile, the range is re-validated (`resolveMarkdownCommandRange()`, `executeMarkdownEditorCommand()`). - `resolveUrl` (`MarkdownUrlResolver` → `MarkdownResolvedUrl`) on `MarkdownPreview` and the editor's preview: the addresses of pictures, links and definitions with a scheme of their own are resolved to a web or relative URL with an optional title. Any other answer leaves the address to the sanitiser as before (`isPermittedResolvedMarkdownUrl()`, `remarkResolveMarkdownUrls`). - `directives` (`MarkdownDirectiveComponents`, `MarkdownDirectiveProps`): inline directives `:name[content]{…}` drawn by host components. The host imports `remark-directive` (`^4`) itself and passes it as `remarkDirective` (no new peer: a bundler resolves even a dynamic import of an absent package at build time). Their attributes are strings, never HTML. Unknown names, block directives and every directive without `remarkDirective` stay their source text. - `<MarkdownEditor ref>` → `MarkdownEditorHandle` with `revealRange(from, to)` (select, focus, scroll into view) and `focus()`. - `useMarkdownPreviewPipeline()` exposes the combined pipeline. README "Markdown: the host's extensions". — README › "Markdown: the host's extensions" (one example with all four extensions, then one bullet each: `toolbarCommands` with `MarkdownEditorSelection` / `MarkdownEditorCommandResult`, the re-validated range `resolveMarkdownCommandRange()` / `executeMarkdownEditorCommand()` / `MarkdownEditorCurrentState` / `MarkdownEditorCommandEdit`; `resolveUrl` with `hasOwnMarkdownUrlScheme()`, `isPermittedResolvedMarkdownUrl()`, `remarkResolveMarkdownUrls`; `directives` + `remarkDirective` with `MARKDOWN_DIRECTIVE_TAG_NAME`, `MARKDOWN_DIRECTIVE_PROPERTIES`, `remarkMarkdownDirectives`, `extendMarkdownSanitizeSchemaForDirectives()`, `parseMarkdownDirectiveAttributes()`; `ref` → `MarkdownEditorHandle` with `clampMarkdownRange()`, `computeMarkdownRevealScrollTop()`, `estimateMarkdownLineTop()`; `useMarkdownPreviewPipeline()` → `MarkdownPreviewPipeline`); README entry table row `./markdown`; SKILL.md › task table row "the host's own markdown notation" and the description (custom toolbar commands, own URL schemes in the preview, inline directives, revealRange); STANDARDS.md § 19 › Markdown fields (the host notation goes through these props, never a second renderer or a wider sanitise schema; added by this pass); checked against `markdownExtensions.ts`, `MarkdownEditor.tsx`, `MarkdownPreview.tsx`, `useMarkdownPreviewPipeline.tsx`, `loadMarkdownLibrary.ts` and `markdownExtensions.test.ts`

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `MARKDOWN_DIRECTIVE_PROPERTIES` | src/markdown/index.ts | README.md |
| `MARKDOWN_DIRECTIVE_TAG_NAME` | src/markdown/index.ts | README.md |
| `MarkdownDirectiveComponents` | src/markdown/index.ts | README.md |
| `MarkdownDirectiveProps` | src/markdown/index.ts | README.md |
| `MarkdownEditorCommand` | src/markdown/index.ts | README.md |
| `MarkdownEditorCommandEdit` | src/markdown/index.ts | README.md |
| `MarkdownEditorCommandResult` | src/markdown/index.ts | README.md |
| `MarkdownEditorCurrentState` | src/markdown/index.ts | README.md |
| `MarkdownEditorHandle` | src/markdown/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `MarkdownEditorSelection` | src/markdown/index.ts | README.md |
| `MarkdownPreviewPipeline` | src/markdown/index.ts | README.md |
| `MarkdownResolvedUrl` | src/markdown/index.ts | README.md |
| `MarkdownUrlResolver` | src/markdown/index.ts | README.md |
| `clampMarkdownRange` | src/markdown/index.ts | README.md |
| `computeMarkdownRevealScrollTop` | src/markdown/index.ts | README.md |
| `estimateMarkdownLineTop` | src/markdown/index.ts | README.md |
| `executeMarkdownEditorCommand` | src/markdown/index.ts | README.md |
| `extendMarkdownSanitizeSchemaForDirectives` | src/markdown/index.ts | README.md |
| `hasOwnMarkdownUrlScheme` | src/markdown/index.ts | README.md |
| `isPermittedResolvedMarkdownUrl` | src/markdown/index.ts | README.md |
| `parseMarkdownDirectiveAttributes` | src/markdown/index.ts | README.md |
| `remarkMarkdownDirectives` | src/markdown/index.ts | README.md |
| `remarkResolveMarkdownUrls` | src/markdown/index.ts | README.md |
| `resolveMarkdownCommandRange` | src/markdown/index.ts | README.md |
| `useMarkdownPreviewPipeline` | src/markdown/index.ts | README.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.26.1..HEAD`: `d70aad1` feat(markdown) host
  toolbar commands, address resolver, inline directives and revealRange; `f9242c5` fix(markdown) the host passes
  `remark-directive` instead of a new optional peer. Read the `## Unreleased` entry and the net diff (the markdown
  entry's index, editor, preview, pipeline hook, library loader, the pure extensions and their test, README, SKILL.md).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated by the change (task table
  row); no new skill. Its description did not name the extensions (only "markdown") and sat at 1,020 characters, so
  this pass rewrote it to 1,021 characters (limit 1,024; double-quoted, it holds colon-space; no hash character)
  naming "markdown (custom toolbar commands, own URL schemes in the preview, inline directives, revealRange)". To make
  room, wording that repeated a capability already named was folded (the shell's "desktop/tablet/phone", "list pages
  with URL filters" stays as the trigger "lost URL filters", "file manager" stays in `./files (file manager, …)`, "one
  trash for all areas" and "many areas need a navigator" became "one trash or a navigator for many areas", "a file
  picker, import" are in the `./files` list); no capability left the description.
- References and READMEs updated: README › "Markdown: the host's extensions" and the `./markdown` row of the entry
  table (by the change); STANDARDS.md § 19 one paragraph (by this pass). README claims checked against the code: the
  resolver sees only non-`http(s):` addresses and a definition counts as a picture when a picture reference uses it;
  an answer stands only if `http(s):` or relative and the sanitiser still runs; a throwing resolver or command edits
  nothing; unknown names, leaf and container directives stay their source text; directive attributes are strings;
  `revealRange` does nothing before the textarea exists; `untrusted` previews take none of it (the untrusted branch
  does not use the pipeline). `remark-directive` is in no `package.json` field (not a peer, as the fix commit says).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): no public symbol
  removed or renamed (`MarkdownLibrary` gains `rehypePluginsWithDirectives`, a field of the loader's result; the
  existing exports keep their shapes). README setup step 5 ("Markdown (optional)") and STANDARDS § 19 still hold (the
  optional peers are still the two named; the default sanitising is unchanged). No other package's docs describe the
  editor's props.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added. Untrusted input: foreign
  markdown keeps the `untrusted` pipeline, which ignores every new prop; on the trusted path the resolver's answer is
  filtered (`isPermittedResolvedMarkdownUrl()`: no other scheme, no `//host`, no control characters or backslash)
  before the sanitiser, and the sanitise schema is widened only by the one directive element with its two data
  attributes, and only when the host passes `directives` with `remarkDirective`. No own variant of a standard concern.
- Checked: `pnpm typecheck` clean; the markdown tests (`src/markdown/*.test.ts`) all pass; `ddd-knowledge-check
  release` on a scratch copy with the version 0.27.0 green.

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| Our admin markdown editor needs a toolbar button that opens our own file picker dialog and inserts a picture reference; how do we add it? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| We write pictures as `asset:logo` in markdown; how do we make the admin markdown preview show them from our file store? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| Can our markdown fields draw inline blocks like `:note[text]{level="high"}` with our own React component? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| A findings list beside the markdown editor should jump to and select the text a finding is about; is there an API? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
