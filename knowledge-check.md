# Knowledge check 0.26.1

Version: 0.26.1
Since: v0.26.0

## Changelog entries

- **Two file tiles fit a narrow file area again** (`./files`): the file grid's narrowest tile is the CSS custom property `--file-tile-min-width`, default 200 px (was a fixed 220 px): `FILE_TILE_GRID_CLASS` is `repeat(auto-fill, minmax(min(100%, var(--file-tile-min-width, 200px)), 1fr))`. With a side menu and a place navigator beside the manager, a laptop window leaves a file area of about 440–455 px; two 220 px tiles and the 12 px gap needed 452 px, so 0.26.0 showed one tile there. Two tiles now fit from 412 px. A host sets the variable on the manager or an ancestor to choose its own minimum (listed in `tokens.json`). `FILE_TILE_MIN_WIDTH_PX` is 200, the variable's fallback; new export `FILE_TILE_MIN_WIDTH_VARIABLE`. **Host action:** a host that copied the grid formula into its own `[data-slot="file-tile-grid"]` rule to change the minimum can drop that rule and set `--file-tile-min-width` instead. Wider managers may show one column more than in 0.26.0. — SKILL.md › task table row "server-made pictures in tiles" (the grid `FILE_TILE_GRID_CLASS`, minimum `--file-tile-min-width`, default `FILE_TILE_MIN_WIDTH_PX` 200, `FILE_TILE_MIN_WIDTH_VARIABLE`); references/files-api.md › "Whole pictures, never cropped" (the formula with the variable, the column rule floor((width + 12) / (min + 12)) with worked counts at 200 px, where a host sets the variable, `fileTileSizesOf` unaffected, the grid's only knob besides host CSS); README › file manager › "Whole tile pictures" (variable, default, a 444 px file area holds two tiles, example `--file-tile-min-width: 180px`); `tokens.json` › `--file-tile-min-width` (optional, not themed); checked against `fileView.ts` (constant, fallback in the class string), `src/files/index.ts` (export), `FileManager.tsx` (doc comment), `fileView.test.ts` and the render fixture `files-render.mjs`

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FILE_TILE_MIN_WIDTH_VARIABLE` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.26.0..HEAD`: `734f291` fix(files) tile
  minimum from --file-tile-min-width, default 200 px. Read the `## Unreleased` entry and the net diff (fileView and its
  test, the files index, FileManager, tokens.json, the render fixture, README, SKILL.md, references/files-api.md).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated by the change (task table
  row, files-api reference). No new skill. The description already names `./files` with "tiles, previews" and routes
  both questions below; it is at its length limit, so the variable lives in the task table row, not the description.
- References and READMEs updated: README › file manager, references/files-api.md, `tokens.json` (all by the change).
  Worked column counts in files-api.md recomputed at 200 px with the 12 px gap: 390 px 1, 444 px 2, 1080 px 5,
  1440 px 6 (correct); "two tiles from 412 px" (2 × 200 + 12) correct. No gap left for this pass to fix.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): searched README,
  STANDARDS.md, SKILL.md, references, tokens and `src/` for 220 px, `220px`, "4 columns" and the 0.26.0 counts at
  220 px (1080 px manager 4): none left outside earlier changelog entries and the 0.26.0 knowledge history (kept);
  `minmax(220px, 1fr)` in `FileCompactList.tsx` is the compact list's name column, not the tile grid (unrelated).
  No other package's docs name the tile grid or its minimum. No removed or renamed public symbol;
  `FILE_TILE_MIN_WIDTH_PX` keeps its name, value now 200.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added; the minimum is a CSS
  custom property of the host contract (`tokens.json`), not a setting.
- Checked: `pnpm typecheck` clean; `pnpm test` all pass; `ddd-knowledge-check release` on a temporary 0.26.1 bump
  (package.json, i18n-keys.json, skill `metadata.version`) green (bump reverted).

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| Our file manager sits beside a side menu and a folder navigator, and on a laptop it shows only one file tile per row; how do we get two tiles or set a smaller tile width? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| We overrode the `[data-slot="file-tile-grid"]` columns in our own CSS to make the admin file tiles narrower; is there a supported way to set the tile minimum instead? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
