# Knowledge check 0.20.0

Version: 0.20.0
Since: v0.19.0

## Changelog entries

- **files: the list's search is no longer named "search file names".** With a drive adapter it searches names, words and meaning of the files (`@mgamadeus/ddd-clouddrive`: the open folder and its subfolders), so its accessible name is "Search files" (`Search files__file-search`, placeholder `Search files…__file-search`) and, in the header's "Here" scope, "Search in this folder and its subfolders" (`Search in this folder and its subfolders__file-search`). The keys `Search file names` and `Search file names…` are gone: a host's translations of them move to the new keys. — `ddd-admin-ui-specialist` › references/files-api.md `FileListToolbar` row (this pass); `i18n/hints.json`; `i18n-keys.json`
- **A grid tile loads the smallest picture that covers it** (`./files`): `FileView.tileSources` (optional, `FileTileSource`: `url`, `width`, `height`) lists the sizes the server made of a picture (e.g. a 320 px thumbnail and a 960 px tile picture). With two or more, the tile's `<img>` carries `srcset` (`fileTileSrcSetOf()`) and `sizes` for the cell its placeholder measured (`fileTileSizesOf()`: the width a covering picture is drawn at, a wide picture in a flat cell included); the browser picks by the screen's pixel density. `src` stays the tile picture. — `ddd-admin-ui-specialist` › references/files-api.md › Several sizes of a tile picture; README › `./files`; SKILL.md task row
- **A text file's tile shows its first lines** (`./files`): `FileView.previewExcerpt` (optional, plain text: the first lines of a text, code, CSV or Markdown file the server read, at most 8 lines / 600 characters) is drawn on a grid tile and a grid card without a picture as a text node in a monospace `<pre>`, clipped by the tile, the type badge kept; never markup, never Markdown. A picture wins over it. `fileTileExcerptOf()` (with `FILE_TILE_EXCERPT_MAX_LINES`, `FILE_TILE_EXCERPT_MAX_CHARACTERS`) says what a tile draws. Office documents with a first-page picture of the server (`tileUrl`) show it like a PDF, cropped from the top, with no change here. — `ddd-admin-ui-specialist` › references/files-api.md › First lines of a text file; README › `./files`; SKILL.md task row
- **Tiles: nothing to change:** without `tileSources` a tile draws its one URL as before. An adapter that knows several sizes of its pictures fills `tileSources` (the drive's adapter of `@mgamadeus/ddd-clouddrive` does). — `ddd-admin-ui-specialist` › references/files-api.md › Several sizes of a tile picture (fewer than two sizes: `src` alone)
- **Text tiles:** without `previewExcerpt` a text file's tile shows its icon as before. An adapter whose server sends the first lines of a file (the drive's `previewExcerpt` of list items) passes them through unchanged. — `ddd-admin-ui-specialist` › references/files-api.md › First lines of a text file
- **Translations (the one break, 0.x minor):** a host that translates the file manager's search field itself moves its texts of `Search file names` / `Search file names…` to `Search files__file-search`, `Search files…__file-search` and `Search in this folder and its subfolders__file-search` (`i18n/hints.json` suggests the German texts). — `ddd-admin-ui-specialist` › references/files-api.md `FileListToolbar` row (this pass); CHANGELOG (this entry, written in this pass)

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FILE_TILE_EXCERPT_MAX_CHARACTERS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_TILE_EXCERPT_MAX_LINES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTileSource` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileTileExcerptOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileTileSizesOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileTileSrcSetOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change, over `git diff v0.19.0..HEAD` (2c68c6c), `## Unreleased`, the
skill and `references/files-api.md`, README and `i18n/hints.json`, against `src/files/fileView.ts`, `FileCard.tsx`,
`FileManager.tsx` and the drive adapter that fills the new fields (`@mgamadeus/ddd-clouddrive` 2.8.0,
`driveFileViewOf()`).

- **Version:** 0.20.0, a minor (0.x): two additive features and one break for hosts with their own translations of
  the search field (the keys `Search file names` / `Search file names…` are gone).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` task table row (with the change:
  Office first pages, a text file's first lines, srcset). The description already names "./files (… search, tiles,
  previews)"; no change (1015 characters).
- References and READMEs updated: `references/files-api.md` (with the change: first lines of a text file, several sizes
  of a tile picture); README › `./files`. This pass: the `FileListToolbar` row in `references/files-api.md` names the
  field's new accessible names and keys and that the adapter decides what the search covers.
- Stale knowledge removed: grep of README, skill, references and hints for "Search file names" / "file names": none
  left outside the changelog. The changelog's Host / operator said "Nothing to change, nothing breaks" beside the key
  removal: the translation move is named there in this pass ("Translations (the one break, 0.x minor)").
- Standards: no token, secret or setting; `previewExcerpt` is foreign text rendered as a text node in a `<pre>`, never
  markup (`ddd-untrusted-input-specialist` rule), `tileSources` URLs with white space or a comma are dropped before they
  reach `srcset`.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Drive grid tiles load the big 960 px picture even for small tiles" → `ddd-admin-ui-specialist` (task row;
    files-api.md › Several sizes of a tile picture: `FileView.tileSources`, `fileTileSrcSetOf()`).
  - "Show the first lines of Markdown or CSV files in the file grid" → `ddd-admin-ui-specialist` (files-api.md › First
    lines of a text file: `FileView.previewExcerpt`, `fileTileExcerptOf()`).
  - "Our German translation of the file search placeholder disappeared after the update" → `ddd-admin-ui-specialist`
    (files-api.md `FileListToolbar` row; CHANGELOG Host / operator).
- Review findings: none.
- Gates: `ddd-knowledge-check release` OK; typecheck, 701 tests, build, render tests, i18n manifest check, tokens
  utilities, check-package all OK.
