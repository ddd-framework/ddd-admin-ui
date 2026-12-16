# Knowledge check 0.26.0

Version: 0.26.0
Since: v0.25.4

## Changelog entries

- **Tile pictures are never cropped** (`./files`, `./search-hit`; visual change): a file tile and a trash card draw their picture whole (`object-contain`), centred on the tile's ground, in a media box of a fixed 4:3 shape instead of a fixed height; a PDF or Office file shows its whole first page, not its top strip. The tile grid fills the manager's width with tiles of at least 220 px (`repeat(auto-fill, minmax(min(100%, 220px), 1fr))`) instead of 1 to 4 fixed columns, so a wide list gets more tiles, never flat strips. The file search's picture tiles and its preview column show the whole picture or page too. `fileTileSizesOf(file, cellWidth, cellHeight, fit)` takes the fit (default `contain`) and sizes `srcset` by the drawn width, so a portrait or a page loads a smaller picture. **Switch:** `tileImageFit: 'cover'` on `FileManager` (also `FileCard`, `FileSearch`; `FileSearchHitTile` `imageFit`) restores the covering look. New exports: `FileTileImageFit`, `DEFAULT_FILE_TILE_IMAGE_FIT`, `fileTileImageClassOf`, `FILE_TILE_GRID_CLASS`, `FILE_TILE_MIN_WIDTH_PX`, `FILE_TILE_MEDIA_ASPECT_CLASS`; `FileSearchHitImageFit`, `FileSearchHitTileProps`. The media box carries `data-slot="file-tile-media"` and `data-image-fit`, the grids `data-slot="file-tile-grid"`. The search rows' 52 px squares keep covering. **Visible default change, hence a minor in 0.x:** every host that updates sees whole pictures with a ground around them, taller 4:3 tiles and a different column count, without changing code. **Keep the old look:** pass `tileImageFit="cover"` to `FileManager` (it reaches the tiles, the trash cards and the file search; a host's own `FileCard` / `FileSearch` take the same prop, `FileSearchHitTile` takes `imageFit="cover"`): the picture fills the box and is cut again, a page keeps its top. The 4:3 box and the 220 px grid have no prop; a host that needs the former fixed height or column counts styles `[data-slot="file-tile-media"]` / `[data-slot="file-tile-grid"]` in its own CSS. — SKILL.md › task table row "server-made pictures in tiles" (symptoms "tile pictures appear cropped or tiles turn into flat strips", the switch and every new export); references/files-api.md › "Whole pictures, never cropped" (4:3 box, `object-contain`, the switch and where it reaches, `data-slot` / `data-image-fit`, the auto-fill grid with worked column counts, the rows' 52 px squares left covering; the default change since 0.26.0 and the host CSS route for the old box and grid added by this pass) and › "Several sizes of a tile picture" (`fileTileSizesOf(file, cellWidth, cellHeight, fit)`, contain vs cover drawn width); references/file-areas-navigator-search-origin.md › `./search-hit` (`FileSearchHitTile` `imageFit`, `FileSearchHitImageFit`, `FileSearchHitTileProps`); README › file manager › "Whole tile pictures" and "Server-made pictures"; checked against `FileCard.tsx` (both the grid tile and the trash card use the 4:3 box, no `h-36` / `h-[132px]` left), `FileManager.tsx` (`FILE_TILE_GRID_CLASS` on both grids, the prop passed to `FileCard` and `FileSearch`), `FileSearch.tsx` (picture tiles and preview column follow the fit, rows stay `cover`), `FileSearchHit.tsx`, `fileView.test.ts` and the render fixtures

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `DEFAULT_FILE_TILE_IMAGE_FIT` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FILE_TILE_GRID_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FILE_TILE_MEDIA_ASPECT_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FILE_TILE_MIN_WIDTH_PX` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitImageFit` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitTileProps` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileTileImageFit` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileTileImageClassOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.25.4..HEAD`: `f912c4a` feat(files) tile
  pictures are never cropped. Read the `## Unreleased` entry and the net diff (FileCard, FileManager, FileSearch,
  FileSearchHit, fileView and its test, both index files, the render fixtures, README, SKILL.md, both references).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (task table row, files-api
  reference, search-hit reference; by the change). No new skill. The description names `./files` with "tiles,
  previews" and `./search-hit`, which routes both questions below to it; it is at its length limit, so the symptom
  ("cropped tiles") lives in the task table row, not the description.
- References and READMEs updated: README › file manager (by the change); references/files-api.md (by the change; the
  0.26.0 default change and how a host keeps the old box and grid through `data-slot` CSS, this pass);
  references/file-areas-navigator-search-origin.md (by the change). Gaps fixed by this pass: the changelog did not say
  that the new look is a visible default change shipped as a 0.x minor, nor that `tileImageFit="cover"` brings back
  only the cut picture while the 4:3 box and the 220 px grid have no prop (host CSS on `[data-slot="file-tile-media"]`
  / `[data-slot="file-tile-grid"]`); the `FileView.tileSources` doc comment still said the browser takes the size that
  "covers the tile" (now: fills the drawn picture, by the tile's fit).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): searched README,
  STANDARDS.md, SKILL.md, references, tokens and `src/` for tiles that cover, a fixed tile height (`h-36`, 132 px) or
  fixed column counts (1–4 columns, `@min-[1000px]`, "4 columns from 1000 px"): none left outside earlier changelog
  entries (history, kept). `fileTileSizesOf` keeps its three-argument call working (`fit` optional, default
  `contain`); its doc and the references describe the new default. No removed or renamed public symbol.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added.
- Checked: `pnpm typecheck` clean; `pnpm test` all pass; `ddd-knowledge-check release` on a temporary 0.26.0 bump
  (package.json, i18n-keys.json, skill `metadata.version`) green (bump reverted).

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| After updating ddd-admin-ui the file manager's tiles show the whole photo with a ground around it instead of filling the tile; how do we get the old cropped tiles back? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| Our chat widget draws drive search hits with FileSearchHitTile and portrait pictures get their heads cut off; can the tile show the whole picture? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
