# Knowledge check 0.24.0

Version: 0.24.0
Since: v0.23.0

## Changelog entries

- **Result sets in the file search** (`./files`): a place's answer may come as independent sets, one per source it covers — each chosen connected drive of the drives tab (`FileSearchPlaceResult.sets`, `FileSearchResultSetView`: `key`, `label`, `status`, `hits`, `count`, `countIsAtLeast`, `belowCutCount`, `hasMore` / `onLoadMore` / `isLoadingMore`, `note`, `errorDetail` / `onRetry`, `unappliedFilters`). With two or more sets a row of set chips (with counts) under the place tabs chooses the set; the list, the arrow keys, the counter and "Show more" belong to that set only — no merged list of the drives, the "Show more" of one set never pages another. Pure `fileSearchSetsOf`, `fileSearchActiveSetKeyOf`, `fileSearchResultOfSet`. New text key with a hint: `Result sets of this place` (context `file-search`). A host that sends no sets is unchanged. Host notes: ddd-clouddrive 2.21.0 answers its connected drives as sets; a host needs this version to see them (an older admin-ui ignores `sets` and draws only the place's own fields). A host with its own `useFileSearch` fills `sets` with one entry per chosen connected drive, each with its own `onLoadMore` / `onRetry`; one set or none keeps the place's fields. The new text key goes into the host's text export. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md (table row `FileSearchPlaceResult.sets` with `fileSearchSetsOf`, `fileSearchActiveSetKeyOf`, `fileSearchResultOfSet`; the list of the chosen set; the drives place as sets) and SKILL.md file search task row; README.md › `./files` (result sets); the text key in i18n-keys.json and i18n/hints.json

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FileSearchResultSetView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchActiveSetKeyOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchResultOfSet` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchSetsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change, over `git diff v0.23.0..HEAD` (9107bd1), `## Unreleased`, the
skill `ddd-admin-ui-specialist` (SKILL.md task table, references/file-areas-navigator-search-origin.md) and README.md ›
`./files`, against `src/files/fileSearchModel.ts`, `FileSearch.tsx`, `src/files/index.ts` and the spec
`src/files/fileSearchResultSets.test.ts`.

- **Version:** 0.24.0 (minor of a 0.x package: one optional field `FileSearchPlaceResult.sets`, new exports, one text
  key). No breaking change: a host that sends no sets (or one set) is drawn as before.
- Skills new or updated, their `description` triggers: no new skill, no description change (it already triggers on
  the file manager and its search). Added in this pass: the SKILL.md task row of the file search names
  `FileSearchPlaceResult.sets` (one set per connected drive, set chips, paging inside the chosen set, no merged list).
- References and READMEs updated with the change: references/file-areas-navigator-search-origin.md (the `sets` row),
  README.md › `./files` (result sets). Added in this pass: the reference's "what it draws" says the list of a place in
  sets is the chosen set's, never a merged one, and "what the places ask" says two or more chosen drives come as sets
  (ddd-clouddrive 2.21.0); README.md's summary of the file search says the same of "one list best first".
- Stale knowledge removed: "one list best first" (reference and README) and "the drives place: one request per
  connected drive … each answering on its own" read as one list over the drives; both now name the sets.
- Changelog host notes completed in this pass: the field list names `countIsAtLeast` and `belowCutCount` too; a host
  needs 0.24.0 to see the sets of ddd-clouddrive 2.21.0 (an older admin-ui ignores `sets`); a host with its own
  `useFileSearch` fills one set per chosen drive with its own `onLoadMore` / `onRetry`; the new text key goes into the
  host's text export. The chat widget of ddd-agents 2.26.0 draws its sets itself and does not need this version.
- Standards: no token, secret or setting.
- Trigger questions (a fresh session picks the right skill):
  - "The drive search over two connected Google Drives should page each drive on its own instead of one mixed list:
    what does my useFileSearch answer?" → `ddd-admin-ui-specialist` (file-areas-navigator-search-origin.md ›
    `FileSearchPlaceResult.sets`, `FileSearchResultSetView`).
  - "Which set is drawn when the chosen set chip disappears after a new search?" → same skill
    (`fileSearchActiveSetKeyOf`: the chosen key while the place has it, else the first).
- Review findings: none beyond the stale lines and host notes above.
- Gates (versions bumped to 0.24.0 for the run, then restored): `ddd-knowledge-check release` (bin of mgamadeus/ddd)
  OK, 4 new symbols, 4 named; `typecheck` OK; `build` OK; `test` 757 pass, 0 fail (check-package included).
