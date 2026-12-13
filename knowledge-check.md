# Knowledge check 0.22.1

Version: 0.22.1
Since: v0.22.0

## Changelog entries

- **File search picture grid** (`./files`, `./search-hit`): the tiles have one minimum width (108 px, `auto-fill`) in every layout, so a narrow pane (the preview column open, a phone) shows fewer columns instead of five tiles of about 60 px whose names ran into each other. The grid used viewport breakpoints (`xl:grid-cols-5`), not the pane's width. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › One hit outside the manager (`FileSearchMiddleTruncatedText`: a host grid of tiles gives them one minimum width, `repeat(auto-fill, minmax(108px, 1fr))`); SKILL.md file search task row (picture grid)
- **Middle-cut names never leave their box** (`FileSearchMiddleTruncatedText`, the file manager's `FileNameText`): the head keeps room for its ellipsis, and the kept end shrinks (with an ellipsis) only after the head; before, the end never shrank, the head collapsed to nothing without an ellipsis and the end ran over the next tile. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › One hit outside the manager (`FileSearchMiddleTruncatedText`); references/files-api.md › `FileNameText` row (added in this pass)

## New symbols

None: no public symbol is new since v0.22.0.

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` (references only); a layout fix without new API, the description already names the file search and `./search-hit`, no new trigger needed.
- References and READMEs updated: references/file-areas-navigator-search-origin.md (with the fix: tile minimum width, the end shrinks after the head), references/files-api.md (`FileNameText` row, this pass). README needs no change: it names no column count of the picture grid.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): searched README and the skill for column counts, `grid-cols`, breakpoints of the picture grid and "five tiles": none left (the remaining `grid-cols` / breakpoint mentions concern `EntityListBody tableBreakpoint` and the shell, not the file search). No symbol renamed or removed. No `ddd-standards` concern touched.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "The file search picture tiles get tiny beside the open preview column — how many columns does the grid use?" → `ddd-admin-ui-specialist` › file-areas-navigator-search-origin.md (one minimum width, `auto-fill`, `minmax(108px, 1fr)`; the pane decides the columns).
  - "In my chat widget the middle-cut file names of `FileSearchHitTile` run into the next tile." → `ddd-admin-ui-specialist` › file-areas-navigator-search-origin.md (`FileSearchMiddleTruncatedText`, a grid with a minimum tile width; fixed in 0.22.1).
