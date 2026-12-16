# Knowledge check 0.25.4

Version: 0.25.4
Since: v0.25.3

## Changelog entries

- **The file manager's place navigator ends above the host's foot bar** (`./files`, `FileManager` with `navigator`): the column carries `data-files-navigator` (`sticky` on a page that scrolls, `fill` in a page-fill manager; `FILES_NAVIGATOR_PLACEMENTS`), a public styling hook. From `md` its sticky place and height are the rule `[data-files-navigator='sticky']` in `components.css`: below `--nav-h` + 0.75rem, as tall as the window less the optional `--files-navigator-bottom-inset` (`FILES_NAVIGATOR_CSS_VARIABLES`; default 0.75rem + the larger of `--floating-foot-inset` and `--ddd-composer-band-height` + the safe area, the inset rule of the search preview column). The place list scrolls inside, so Trash and the navigator's foot stay reachable. A host with `--floating-foot-inset` or the composer band needs no rule; a host rule on the column's `md:sticky` class no longer matches (the classes are gone) and is replaced by the attribute or the inset property. Without a foot bar the height is unchanged. — references/file-areas-navigator-search-origin.md › navigator (the attribute and its values, the rule, the inset and its default, never the Tailwind classes; `FilesNavigatorPlacement` and the dropped `aside.md\:sticky` host rule added by this pass); SKILL.md › task table row "many areas" (styling hook `data-files-navigator`, `--files-navigator-bottom-inset`); README › file manager › file search (navigator paragraph with a host inset example); `tokens.json` (`--files-navigator-bottom-inset`; `--floating-foot-inset` now names the navigator and the search preview column, this pass); checked against `FileManager.tsx` (both columns carry the attribute, no `md:sticky` left), `components.css` and `src/files/filesNavigatorLayout.test.ts`

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FILES_NAVIGATOR_COLUMN_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILES_NAVIGATOR_CSS_VARIABLES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILES_NAVIGATOR_PLACEMENTS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FilesNavigatorPlacement` | src/files/index.ts | README.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.25.3..HEAD`: `212769a` fix(files) navigator
  foot. Read the `## Unreleased` entry and the net diff (FileManager, `filesNavigatorLayout.ts` and its test,
  `components.css`, `files/index.ts`, tokens.json, README, SKILL.md, the navigator reference).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (task table row and the
  navigator reference, by the change and this pass). No new skill; the description already names the file manager and
  "many areas need a navigator", which route both questions below to it (unchanged, at its length limit).
- References and READMEs updated: README › file manager (by the change); references/file-areas-navigator-search-origin.md
  (by the change; `FilesNavigatorPlacement` and the dropped host rule, this pass); tokens.json `--floating-foot-inset`
  (this pass). Gaps fixed: the changelog said only that a host rule on `md:sticky` no longer matches; it now tells hosts
  to drop such a rule (`aside.md\:sticky`), why it is no longer needed, and what replaces it for another foot bar; the
  `--floating-foot-inset` token listed only the floating blocks that keep above it, not the sticky columns.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): no doc, skill, test or
  fixture told hosts to style the navigator through its classes or named `md:sticky` for it; the only remaining
  occurrence is the guard in `filesNavigatorLayout.test.ts`. No removed or renamed public symbol.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added.
- Checked: `pnpm typecheck` clean; `pnpm test` all pass; `ddd-knowledge-check release` on a temporary 0.25.4 bump
  green (bump reverted).

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| In our admin app the file manager's place list runs under our agent bar at the bottom, so Trash is hidden; how do I keep the navigator above the bar? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| After updating ddd-admin-ui our CSS rule `aside.md\:sticky` on the files navigator does nothing any more; what replaces it? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
