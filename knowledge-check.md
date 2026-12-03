# Knowledge check 0.13.2

Version: 0.13.2
Since: v0.13.1

## Changelog entries

`N` = `.claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md`,
`R` = `.claude/skills/ddd-admin-ui-specialist/references/files-api.md`.

- **Files: a navigator group with its own area** (`./files`; `FileAreaGroupView.areaKey`, `accessIconKind`,
  `accessLabel`; `FileAreaTreeEntry.ownArea`, `isCollapsible`; `FolderTree` draws an area row with a separate chevron;
  the filter also matches the own area's name; `visibleAreasOfTree` lists the own area always) — N › Navigator (text
  and the `FileAreaGroupView`, `buildFileAreaTree`, `visibleAreasOfTree` rows), R › Navigator props (`isCollapsible`)

## New symbols

None: no public symbol is new since v0.13.1 (the change adds optional fields to `FileAreaGroupView` and
`FileAreaTreeEntry`, named above).

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.13.1..HEAD` (src/files, CHANGELOG) against the skill
`ddd-admin-ui-specialist`, its references `file-areas-navigator-search-origin.md` and `files-api.md`, and README.md.

- Skills new or updated, their `description` triggers: no skill changed; the SKILL.md files row already names
  `FileAreaGroupView.areaKey` / `accessIconKind` and the description names `./files` (navigator, areas), which covers
  the change.
- References and READMEs updated: `file-areas-navigator-search-origin.md` (the `FileAreaGroupView` row said a group
  "only expands"; the `buildFileAreaTree` row now names `ownArea`, `isCollapsible` and the own-area filter match; the
  `visibleAreasOfTree` row names the own area), `files-api.md` (`isCollapsible` is false for an own-area group without
  other areas). README needs no change (it names no navigator group detail).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the "a group only
  expands" statement and the `buildFileAreaTree` entry shape; no symbol renamed or removed, groups without `areaKey`
  are unchanged, so packages building on `./files` need no change.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our navigator group for a space should open the space's own files when clicked, and only expand when it has more
    areas — what do we set?" → `ddd-admin-ui-specialist` (N › Navigator `FileAreaGroupView.areaKey`).
  - "How do we show a small 'partners see this' icon after a navigator group's label?" → `ddd-admin-ui-specialist`
    (N › Navigator `accessIconKind` / `accessLabel`).
