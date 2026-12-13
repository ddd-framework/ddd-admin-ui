# Knowledge check 0.21.0

Version: 0.21.0
Since: v0.20.0

## Changelog entries

- **The file search** (`./files`, boards SU-A1 … SU-R1): `FileManagerProps.search` (`FileSearchOptions`) opens `FileSearch`: one field that always looks at names, content and meaning (no Here / Everywhere switch, no "in content" switch; `/` or ⌘/Ctrl+K), the place as tabs with counts (the open folder with its subfolders → the area → all areas → connected drives; Tab widens one step), one list best first with the reason (Name · Content with page / slide / sheet / line · Meaning), the place as a path and the marked words (yellow literal, turquoise meaning), weaker hits folded below the cut ("N weaker hits hidden", Show), the grid by itself when most hits are pictures, a preview column (a sheet on a phone) with every match of the file, filters as buttons with counts (type; today, 7 days, 30 days, this year, "Choose period"), "Did you mean", recognised filters as chips, an assistant banner for a question (`onAsk`), honest states (names first while content and meaning come, nothing here but elsewhere, really nothing, files not yet searchable, a failing drive with Try again) and a start panel while the field is empty (recent searches and recently opened files in local storage, quick filters, keys). Listbox / option semantics with the field as combobox, the count in a live region, no interactive element inside a hit. The host's `useFileSearch(request)` answers `FileSearchState` built on the drive's search answer (`rankClass`, `nameHighlights`, `passage`, `passageHighlights`, `page`, `pageKind`, `line`, `belowCutCount`, `scope`; `meaningMatchText` and `unreadableFileCount` from drive service 3.9.0 / ddd-clouddrive 2.9.0; the still reserved `facets`, `didYouMean`, `recognizedFilters`, `furtherMatches`); every field past `status` and `hits` is optional and its counter, chip or line stays hidden while it is null. Pure helpers: `fileSearchRequestOf`, `fileSearchPlacesOf`, `widenFileSearchPlace`, `stableFileSearchOrderOf`, `isFileSearchGridPreferred`, `fileSearchKeyActionOf`, `moveFileSearchActive`, the local storage readers and writers, `fileSearchHitDataOf`, `FILE_SEARCH_PLACE_SCOPE_KINDS` / `fileSearchPlaceOfScopeKind`. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › The file search; README › `./files` (file search paragraph); SKILL.md task row
- **`./search-hit`, a new entry**: one hit of a file search as a presentational block, `FileSearchHitRow` (thumbnail, marked name, reason with its place in the file, place path, marked passage) and `FileSearchHitTile` (pictures), with `FileSearchMarkedText`, `FileSearchReasonMark`, `FileSearchPlacePath`, `DEFAULT_FILE_SEARCH_HIT_LABELS` and the pure `fileSearchReasonOf`, `fileSearchLocationOf`, `fileSearchTextSegmentsOf`, `FILE_SEARCH_RANK_CLASSES`. Plain props (`FileSearchHitData`), texts as `labels`, no store, router, provider or other entry: a chat widget or a canvas draws search hits like the file manager. `./files` draws its hits with it. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › One hit outside the manager: `./search-hit`; README entry table; SKILL.md task row
- `FileListToolbarSearch.onFocus` (optional): the toolbar field reports its focus (the file search opens on it). — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › The file search (the toolbar field opens it on focus); CHANGELOG
- Token manifest: `bg-brand/30` (the turquoise mark of a match by meaning) is listed under `brand`. — `tokens.json` (`brand`); CHANGELOG — a manifest entry, no skill change needed
- **The file search, opt-in, nothing breaks:** without `search` the manager behaves as before (`areaSearch`, Here / Everywhere). To adopt it pass `search={{ useFileSearch, connectedDrives }}` with a stable hook that maps the drive's search answer to `FileSearchState` (`@mgamadeus/ddd-clouddrive` 2.9.0's screen hook, `createCloudDriveFileSearchHook`, is the reference for that mapping; its drive screen switches to the file search by itself). With `search`, `areaSearch` is ignored: it is **deprecated** and stays working for hosts without `search`. New URL keys `speriod`, `ssort`, `sweaker` beside `sq`, `sscope`, `sfamily`, `sfrom`, `sto` (renamable with `urlKeys`); a host page using those names for its own state collides with them. Recent searches and recently opened files are kept in local storage under `ddd-admin-ui.file-search.*` (`storageKey`; `null` keeps none). — CHANGELOG › Host / operator (ddd-clouddrive 2.9.0 named as the reference hook in this pass); `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md (deprecation of `areaSearch`)
- **`./search-hit`:** new entry, no peer change; a host that draws hits outside the manager maps its hits to `FileSearchHitData` and passes translated `labels`. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › One hit outside the manager; README entry table

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `./search-hit` | package.json | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `DEFAULT_FILE_SEARCH_HIT_LABELS` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `EMPTY_FILE_SEARCH_VALUES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_GRID_MIN_HITS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_OPENED_MAX` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PERIODS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PLACES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PLACE_SCOPE_KINDS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_RANK_CLASSES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_RECENT_MAX` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_SORTS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearch` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitBlockProps` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchHitData` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitLabels` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitRow` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitRowProps` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchHitTextFields` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchHitTile` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchHitView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchKeyAction` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchKeyEvent` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchLocation` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchLocationKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchMarkedText` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchOpenedEntry` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchOptions` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchPassageView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchPeriod` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchPlace` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchPlacePath` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchPlaceResult` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchPlaceStatus` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchPlaceView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchPlacesInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchRankClass` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchReasonKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchReasonMark` | src/search-hit/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchRecentEntry` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchRecognizedFilterView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchRequest` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchRequestContext` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSort` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchState` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchStorage` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchTextRange` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchTextSegment` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchUnreadableView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchValues` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `addFileSearchOpened` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `addFileSearchRecent` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchFamiliesOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchHitDataOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchHitKeyOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchKeyActionOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchLocationOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchPassagesOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchPeriodRangeOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchPlaceOfScopeKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchPlacesOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileSearchReasonOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileSearchRequestOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileSearchTextSegmentsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `isFileSearchGridPreferred` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `isFileSearchOpenKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `isFileSearchPicture` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `isFileSearchQuestion` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `moveFileSearchActive` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `readFileSearchOpened` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `readFileSearchRecents` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `stableFileSearchOrderOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `widenFileSearchPlace` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `writeFileSearchList` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change, over `git diff v0.20.0..HEAD` (ee6eae1 and the CSS fix 5dc3545),
`## Unreleased`, the skill and `references/file-areas-navigator-search-origin.md`, README, against
`src/files/FileSearch.tsx`, `src/files/fileSearchModel.ts`, `src/search-hit/` and the consumer of
`@mgamadeus/ddd-clouddrive` (its `createCloudDriveFileSearchHook`, 2.9.0).

- **Code against docs (checked):** the options, URL keys, places, keys, the start panel's local storage (tolerant of a
  missing or throwing store, no URLs kept), the listbox / combobox semantics and the `./search-hit` entry without
  store, router or provider match the reference and the README.
- **Stale knowledge fixed (this pass):** the changelog listed `meaningMatchText` and `unreadableFileCount` as reserved;
  the drive service 3.9.0 fills them and ddd-clouddrive 2.9.0 maps them — now named so, the rest stays reserved. The
  host note names ddd-clouddrive 2.9.0's hook as the reference mapping.
- **Gap (not blocking):** the drive's `isReadByOcr` (a hit on a scanned page read by OCR) has no field in
  `FileSearchHitTextFields`, so the search draws no OCR mark; a later minor may add it.
- **Untrusted input:** hit names, passages, captions (`meaningMatchText`) and highlights are drawn as React text
  through `fileSearchTextSegmentsOf` (UTF-16 ranges, clamped), never as HTML; no `dangerouslySetInnerHTML`.
- **ddd-standards:** no token, secret or setting; local storage keys under `ddd-admin-ui.file-search.*`.
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` — two task rows and the reference
  section with the change; this pass: the description names "file search", the entry `./search-hit` and the trigger
  "search hits in a chat" (1,020 characters, no hash, quoted; older entries tightened).
- References and READMEs updated: `references/file-areas-navigator-search-origin.md` › The file search, README
  (`./search-hit` entry, `./files` file search) with the change; CHANGELOG in this pass.
- Version fields of the release: `package.json` `version`, SKILL.md `metadata.version` (stands at 0.17.0, behind since
  0.18.0), `i18n-keys.json` / contract constants as the release checklist names them.
- Gates (local, 5dc3545 + this pass): typecheck, 726 unit tests, build, `test:render`, i18n manifest check, tokens
  utilities, `check-package` all green; the consumer run (T5b) is left to CI on 5dc3545.

## Trigger questions

| Question | Skill picked |
|---|---|
| "How do I give our file manager one search field over names, content and meaning, with the folder / area / all areas as tabs?" | `ddd-admin-ui-specialist` ("file search" → `references/file-areas-navigator-search-origin.md` › The file search: `FileManagerProps.search`, `FileSearchOptions.useFileSearch`) |
| "The agent's chat widget should show drive search hits exactly like the file manager does: which component?" | `ddd-admin-ui-specialist` ("search hits in a chat", `./search-hit` → `FileSearchHitRow`, `FileSearchHitData`) |
