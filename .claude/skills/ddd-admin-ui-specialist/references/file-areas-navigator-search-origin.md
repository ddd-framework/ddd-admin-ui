# File manager with many areas: navigator, overview, search, origin (`./files`)

What `FileManager` offers a host whose file areas come from several places (the own drive, team spaces, connected
drives of external accounts). All of it is optional; a manager without these props looks as before.

Contents: [Navigator](#navigator) · [Overview, area head, area lock](#overview-area-head-area-lock) ·
[The file search](#the-file-search) · [One search over every area](#one-search-over-every-area) · [Origin, access and agent path of a file](#origin-access-and-agent-path-of-a-file) ·
[Files without a size](#files-without-a-size) · [Viewer head in a host row](#viewer-head-in-a-host-row) · [Traps](#traps)

## Navigator

`FileManager` `navigator` (`FileAreaNavigatorOptions`: `sections`, `groups`, `collapseAbove`, `footer`) draws the
areas from `md` as a navigator on the left: a filter field, sections in the given order, groups collapsed above a
count, connection nodes (always open, second line, state dot; a connection without areas says so). The open area's
folders sit under its row; arrow keys move between rows. With a navigator, `renderAreaPicker` is drawn only below `md`.
A `group` may name its own area (`FileAreaGroupView.areaKey`, one of its areas): its row opens that area like an area
row, the other areas list below it and the chevron shows only when there are any (`FileAreaTreeEntry.ownArea`,
`isCollapsible`); `accessIconKind` / `accessLabel` add a small icon after the label that says who sees it.

The navigator column carries `data-files-navigator` (public styling hook; `sticky` on a page that scrolls, `fill` in
a page-fill manager — `FILES_NAVIGATOR_PLACEMENTS`, type `FilesNavigatorPlacement`). Sticky from `md`, it sits below the page chrome (`--nav-h` +
0.75rem) and is as tall as the window below it less `--files-navigator-bottom-inset` (`FILES_NAVIGATOR_CSS_VARIABLES`,
optional; default 0.75rem + the larger of `--floating-foot-inset` and `--ddd-composer-band-height` +
`env(safe-area-inset-bottom)`; rule `[data-files-navigator='sticky']` in `components.css`, the same inset rule as the
search preview column). A host whose agent bar sets `--floating-foot-inset` or the composer band needs no rule; another
foot bar sets the inset (declared on `body` when derived from `--ddd-composer-band-height`). The place list scrolls
inside the column, so Trash and `bottom` ("Show test spaces") stay reachable. Never target the column's Tailwind
classes (`FILES_NAVIGATOR_COLUMN_CLASS` holds only width and corner); they are no contract. A host rule from before
0.25.4 on `aside.md\:sticky` matches nothing any more and is dropped.

| Symbol | Role |
|---|---|
| `FileAreaNavigatorOptions` | the manager prop; a `Pick` of `FolderTreeNavigator` (`sections`, `groups`, `collapseAbove`, `footer`) |
| `FolderTreeNavigator` | the same options on `FolderTree` (`FolderTreeProps.navigator`) for a host that draws the tree itself |
| `FileAreaSectionView` | a section (`key`, `label`), e.g. "Ours" and "Connected drives" |
| `FileAreaGroupView` | a group node an area hangs under, or a `connection` (the account an external area belongs to); a group is no area and only expands, unless `areaKey` names its own area (then its row opens it); `accessIconKind` / `accessLabel`: the small icon after the label and its text |
| `FileAreaRefView` (new fields) | `sectionKey`, `groupKey`, `pinned` (listed first, never collapsed), `iconKind`, `detail` (second line), `status`, `statusLabel` |
| `FileAreaIconKind` | the icon names of an area or group, pure data; `renderFileAreaIcon(kind)` draws one (e.g. in an overview card) |
| `FileAreaStatus` | `ok` / `warning` / `error`; with `statusLabel` ("Expired") a state dot |
| `FILE_AREA_GROUP_COLLAPSE_ABOVE` | 8: the default of `collapseAbove`; a group with more areas starts collapsed unless it holds the open area or the reader opened it |
| `buildFileAreaTree(input)` | the navigator as pure data (`FileAreaTreeInput` → `FileAreaTreeSection[]` of `FileAreaTreeEntry`: an area, or a group with its areas and its `ownArea` (`null` = the row only expands); `isCollapsible` is false for a group with an own area and no other areas; order: sections as given, pinned areas first; a filter keeps areas whose name or detail and groups whose label or detail (or own area's name) contain it, opens every group and leaves out empty sections; open/closed groups by hand come in as `toggledGroups` |
| `visibleAreasOfTree(sections)` | the areas in reading order, a group's own area always, its other areas only while it is open (keyboard next / previous) |

## Overview, area head, area lock

- `renderOverview({ onSelectArea })` (`FileOverviewSlotProps`): the page while the URL names no area. With it the
  manager opens on the overview instead of the first area, the navigator gets an "Overview" row, and every opened
  area is written to the URL (Back returns to the overview).
- `renderAreaHeader({ areaKey, area })` (`FileAreaHeaderSlotProps`): drawn above the open area's file list, right of
  the tree (who the area belongs to, its state, the reader's rights).
- `renderAreaLock` (same props): while it returns something other than `null`, it replaces the toolbar and the file
  list of an area that cannot be read right now (an expired connection); tree and header stay.

## The file search

`FileManager` `search` (`FileSearchOptions`) is the drive file search (boards SU-A1 … SU-R1). With it the manager has no
Here / Everywhere switch and no "in content" switch (`areaSearch` is ignored): one field always searches names,
content and meaning. Focusing the resting field (toolbar or page header), `/` or ⌘/Ctrl+K opens `FileSearch` in place
of the list. URL keys: `sq` (words), `sscope` (place, `''` = the first), `sfamily` (comma list), `speriod`, `sfrom`,
`sto`, `ssort`, `sweaker` (renamable with `urlKeys`).

What it draws: the place tabs (`role="tablist"`, each with its count, a spinner while it searches, a warning when it
failed; Tab in the field widens one step while words are typed), the filter buttons with counts (type, the four
periods `FILE_SEARCH_PERIODS` plus "Choose period"), the order (`FILE_SEARCH_SORTS`), the list / grid switch (the grid
comes by itself when most hits are pictures: `isFileSearchGridPreferred`), one list best first — for a place answered
in result sets (`FileSearchPlaceResult.sets`, below) the list of the chosen set, never a merged one (`role="listbox"`, one
`role="option"` per hit, no interactive element inside a hit, the field is the `combobox` with
`aria-activedescendant`; the count is announced in a polite live region), "N weaker hits hidden" with Show, "N hits in
<wider place>", files the search cannot read yet, a failed drive with Try again, the preview column (a bottom sheet
below `lg`) with every match of the file (each jumps through `onOpenAt`), Open and Show in folder. Empty states:
nothing here but elsewhere (buttons to the places with hits), really nothing (Clear filters, the assistant). While the
field is empty: the start panel (recent searches and recently opened files in local storage under
`storageKey`, quick filters, keys). A question (`isFileSearchQuestion`) shows a banner when the host passes `onAsk`;
the banner spans the whole row (`col-span-full`), also inside a grid parent (the picture grid, a host's grid layout).
Keys: ↑ ↓ (← → Home End in the grid / list), Enter preview (wide: the file opens; narrow: the sheet), ⌘/Ctrl+Enter
the folder (or the assistant for a question), Esc clears, a second Esc closes.

A description match (0.25.0) — the hit's one matched place is its description, tags or a picture's AI caption
(`matchedPart` `DESCRIPTION` of `FileSearchHitTextFields`, or rank class `DESCRIPTION_WORDS`; no page or line:
`isFileSearchDescriptionMatch`) — is the whole reason for the hit, so the preview shows it in full instead of two
lines; one longer than `FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS` (280) starts folded at six lines with a "More" /
"Less" toggle (`isFileSearchDescriptionFoldable`; context `file-search-description`, `aria-expanded`). Plain text with
its marks, never markup. The rows of the list keep two lines.

In the preview column (0.25.0) the large picture and the file name open the file's details — the drawer in its folder
(`onOpenHit(hit, 'open')`: the manager's URL with `file=<id>`), not a download and not the viewer — and the place path
opens that folder (`onOpenHit(hit, 'folder')`). All three are real buttons, reached by Tab, with the focus ring
`FILE_SEARCH_PREVIEW_LINK_CLASS` (`fileSearchPreviewLayout.ts`; labels `Open %name%`, `Show the folder %place%`,
context `file-search-preview`).

The preview column stays in view (0.25.0): from `lg`, in list and tile view, it is sticky below the page chrome and
scrolls on its own when it is taller than the window (`FILE_SEARCH_PREVIEW_COLUMN_CLASS` plus the rule
`[data-file-search-preview-column]` in `components.css`). Two optional custom properties place it
(`FILE_SEARCH_PREVIEW_CSS_VARIABLES`): `--file-search-preview-top` (default `--nav-h` + 1rem; a host whose search head
or own top bar stays on screen sets its height here) and `--file-search-preview-bottom-inset` (default 1rem + the
larger of `--floating-foot-inset` and `--ddd-composer-band-height` + `env(safe-area-inset-bottom)`): a host with a bar
at the window's foot (an agent bar) that sets neither of those sets the bar's height here, so "Show in folder" never
ends under it. Example: `:root { --file-search-preview-bottom-inset: calc(5.5rem + env(safe-area-inset-bottom)); }`.
A value derived from `--ddd-composer-band-height` (e.g. `--file-selection-bar-offset` or `--floating-foot-inset`
computed from it) is declared on `body`, where the composer writes that property, not on `:root`: declared on
`:root`, its `var()` finds no band height there and reads the fallback (0px).
Manual check: a search with about 32 hits, list and tiles, choose a hit near the end: the column is beside it, its
actions above the bar.

Name hits first, no jump: a place may answer `status: 'searching'` with its name hits (`phase: 'names'`); the list
shows them with a progress line and keeps them on top when content and meaning arrive (`stableFileSearchOrderOf`).
Connected drives are their own place and never hold up the list.

What the places ask today (the drive screen's hook of `@mgamadeus/ddd-clouddrive`): the hook asks the place of the
list only. Folder and area: one ranked search of the open space; "all areas": one `GET /search` over our spaces (never a
connected drive); the drives place: one request per connected drive, all at once in the browser, each answering on its
own — two or more chosen drives as result sets (`FileSearchPlaceResult.sets`, one set chip per drive, each with its own
count, "Show more" and retry; ddd-clouddrive 2.21.0 sends them).

### Source, space and the further filters

`FileSearchOptions.filters` (`FileSearchFilterOptions`) adds filter buttons beside Type and Changed; each is off unless
set, because the host's hook must send what is chosen:

| Option | Button | Request field | Drive parameter |
|---|---|---|---|
| `sources: { connectedDriveKeys }` | Source: All sources (default) / Own drive / each connected drive, several at once | `sources` (`FileSearchSourceSelection`: `ownSpaces`, `connectedDriveKeys`) | which routes are called |
| `spaces: true` | Spaces: all (default), one or several of our areas (more than one area, our spaces chosen) | `sources.spaceKeys` | `spaceIds` |
| `uploadedByMe`, `useUploaders(query)` | Uploaded by: Anyone / Me / a person (`FileSearchUploadersQuery`, asked once the menu opened) | `createdByMe`, `uploadedBy` | `createdByMe=true`, `uploadedBy` |
| `created: true` | Created: four periods or a chosen range | `createdFrom`, `createdTo` | `createdFrom`, `createdTo` |
| `origins: true` (or a list) | Origin: Upload, Agent, Copy, Import, Migrated | `origins` (`FileSearchOrigin`) | `origin` (comma list) |

The size filter has no button. The manager builds the choices from its `areas` (`FileSearchSourcesView` of `FileSearchSourceView` entries: the keys of
`connectedDriveKeys` are the connected drives, every other area is ours; `FileSearchProps.sources` for a host that
places `FileSearch` itself) and keeps them in the URL keys `ssource`, `sspace`, `sby`, `smine`, `screated`, `scfrom`,
`scto`, `sorigin`. A choice without our spaces drops the "all areas" tab, one without a connected drive drops the
drives tab (`fileSearchPlacesOf` `sources`), and the list moves to the tab of the choice (`fileSearchSourcesPatchOf`).
"Clear filters" empties them all (`CLEARED_FILE_SEARCH_FILTERS`, `hasFileSearchFilters`).

| Symbol | Role |
|---|---|
| `fileSearchSourceSelectionOf(values, FileSearchSourcesInput)` | the selection of the URL values; `null` = every source and area (unknown keys dropped); `FILE_SEARCH_OWN_SOURCE` (`own`) names our spaces |
| `fileSearchSourcePlanOf(request, connectedDrives)` | `FileSearchSourcePlan`: on "all areas" `ownSpaces` (`FileSearchOwnSpacesCall`: `spaceKeys`, `parameters`) unless the choice leaves our spaces out; on the drives place one `FileSearchConnectedDriveCall` per chosen drive (`FileSearchConnectedDriveInput.unsupportedFilters` left out of its `parameters`, named in `unappliedFilters`); folder and area: nothing (the open area's own request). Several calls run side by side; one source is just that request |
| `fileSearchFilterParametersOf(request, leftOut)` | `FileSearchFilterParameters` (`uploadedBy`, `createdByMe`, `createdFrom`, `createdTo`, `origin`); `FileSearchFilterName` |
| `fileSearchOriginsOf`, `FILE_SEARCH_ORIGINS` | the origin values |
| `FileSearchPlaceResult.unappliedFilters` (`FileSearchUnappliedFiltersView`: `sourceLabel`, `filters`) | sources that did not apply filters (the drive's answered `unsupportedFilters`, or the plan's `unappliedFilters`): one line each above the list, "Google Drive: Uploaded by, Origin not applied"; `fileSearchUnappliedFilterGroupsOf` / `FILE_SEARCH_FILTER_GROUPS` (`FileSearchFilterGroup`) name `createdFrom` + `createdTo` once |
| `FileSearchPlaceResult.sets` (`FileSearchResultSetView`: `key`, `label`, `status`, `hits`, `count`, `countIsAtLeast`, `belowCutCount`, `hasMore` / `onLoadMore` / `isLoadingMore`, `note`, `errorDetail` / `onRetry`, `unappliedFilters`) | independent result sets of one place (each chosen connected drive of the drives tab): two or more draw a row of set chips under the place tabs (`role="tablist"`, each with its count); the list, the arrow keys, the counter and "Show more" are those of the chosen set only (`fileSearchSetsOf` — two or more sets, `fileSearchActiveSetKeyOf` — the chosen key while the place has it, else the first, `fileSearchResultOfSet` — the set's fields over the place's); no merged list; one set or none: the place's own fields |

A filter without words (a type or a period alone) is a search too: every place is asked with `q` empty, the list
reads "Newest first" and its hits carry no reason mark. **Breaking in 0.22.0:** `fileSearchReasonOf()` returns
`FileSearchReason | null` — `null` when nothing matched (it no longer falls back to "Name"); a host that reads the
reason itself writes `fileSearchReasonOf(hit)?.kind`, and `FileSearchReasonMark` draws nothing for `null`. A failed
place (`status: 'error'`) shows "The place did not answer…" with Try again, its tab warns "Could not be searched";
an `unavailable` place shows its `note`. The hit thumbnails go through the manager's picture queue
(`imageLoadConcurrency`, near the viewport only, the retries of `IMAGE_LOAD_RETRY_DELAYS_MS`; the family icon while
it waits). On a phone (360–390 px) the area header's buttons wrap, the header folds to its actions while the search
has words, the path is one line ("… › parent › current") and the place tabs fade at the right edge; nothing scrolls
the page sideways.

| Symbol | Role |
|---|---|
| `FileSearchOptions` | `useFileSearch(request)` (stable identity), `connectedDrives` (`true` or `{ label }`), `filters` (`FileSearchFilterOptions`, below), `allAreasLabel`, `renderPlaceMark`, `onAsk` / `askLabel` / `assistantName` (the button reads "Ask <name>"; absent: "Ask the assistant"), `onOpenAt(hit, location)`, `storageKey` (`null` keeps nothing), `showErrorDetails` (an admin screen: a failed place's raw `errorDetail` behind "Details") |
| `FileSearch` / `FileSearchProps` / `FileSearchPlaceView` | the block for a host that places it itself (values, `onChange(patch)`, request, state, places, `onOpenHit(hit, 'open' \| 'folder')`, `onOpenRecentFile`, `onDeclineRecognizedFilter`, `appliedRecognizedFilters`, `onSearchLiteral`, `onClose`) |
| `FileSearchRequest` | what the hook is asked: `q`, `place`, `places`, `areaKey`, `folderId` (folder place only), `families`, `changedFrom` / `changedTo`, `sort`, `includeBelowCut`, `declinedRecognizedFilters` (`filterName:value` the reader took back), `literalQuery` ("Search for X instead": no spelling correction). `q` may be empty with a filter (every place; send `query=`); empty words and no filter ask nothing |
| `FileSearchState` / `FileSearchPlaceResult` / `FileSearchPlaceStatus` | the answer by place: `status`, `phase`, `hits`, `count`, `belowCutCount`, `hasMore` / `onLoadMore` / `isLoadingMore`, `didYouMean`, `recognizedFilters` (`FileSearchRecognizedFilterView`), `familyCounts`, `periodCounts`, `unreadable` (`FileSearchUnreadableView`), `note` / `onRetry`, `durationMs`, `countIsAtLeast` (`40+`), `correctedQuery` / `originalQueryHadNoHits` ("Showing results for X · Search for Y instead"; `didYouMean` alone: "Did you mean Y?"), `isMeaningUncertain` (a quiet note), `orderedBy` (`MODIFIED`: "Newest first", no reason marks), `errorDetail` (the raw text of a failure, shown only behind "Details" with `showErrorDetails`; without it a failed place says a plain sentence and Try again, never `note` or a server class name), `bestMeaningSimilarity` / `meaningSimilarityAtRank5` (carried, not shown); null hides its counter, chip or line — a count the host skipped (`skippedStages`) is null, never the stale one, and a place without a result never spins |
| `FileSearchHitView` | a hit: `file` (`FileView`; its `thumbnailUrl` / `tileUrl` / `previewUrl` / `previewExcerpt` are the pictures), `areaKey`, `areaName`, `folderNames`, `folderParam`, `score`, `furtherMatches`, `isBelowCut` and the text fields of `FileSearchHitTextFields`; `fileSearchHitDataOf(hit)` gives the plain `FileSearchHitData` of `./search-hit` |
| `FILE_SEARCH_PLACES` / `FileSearchPlace`, `fileSearchPlacesOf(FileSearchPlacesInput)`, `widenFileSearchPlace` | the places narrowest first (the folder only below the root, all areas only with several, drives only with `connectedDrives`); Tab's next place |
| `FILE_SEARCH_PLACE_SCOPE_KINDS`, `fileSearchPlaceOfScopeKind` | place ↔ the drive's scope kind (`FOLDER`, `SPACE`, `ALL_SPACES`, `CONNECTED_DRIVE`) |
| `FileSearchValues`, `EMPTY_FILE_SEARCH_VALUES`, `fileSearchRequestOf(values, FileSearchRequestContext)`, `fileSearchFamiliesOf`, `fileSearchPeriodRangeOf` (`FileSearchPeriod`), `FileSearchSort` | URL values → request (`null` without words or a filter) |
| `fileSearchPassagesOf`, `fileSearchHitKeyOf`, `stableFileSearchOrderOf`, `isFileSearchPicture`, `FILE_SEARCH_GRID_MIN_HITS`, `isFileSearchQuestion` | the list as data |
| `FileSearchRecentEntry`, `FileSearchOpenedEntry`, `addFileSearchRecent`, `addFileSearchOpened`, `readFileSearchRecents`, `readFileSearchOpened`, `writeFileSearchList` (`FileSearchStorage`), `FILE_SEARCH_RECENT_MAX`, `FILE_SEARCH_OPENED_MAX` | local storage, tolerant of a missing, full or foreign store (no URLs kept: they expire) |
| `fileSearchValuesPatchOf` | a URL write with words always names the place (`sscope`): a reload searches where it searched; a search URL without one, a folder open, searches the folder |
| `fileSearchRecognizedFilterPatchOf`, `fileSearchRecognizedFilterUndoOf`, `fileSearchWordsWithout` | a recognised type or changed range taken into the filters: its words leave the field (`report *.pdf` → `report` + PDF); the chip's ✕ gives them back and takes the filter out |
| `fileSearchKeyActionOf` (`FileSearchKeyEvent` → `FileSearchKeyAction`), `isFileSearchOpenKey`, `moveFileSearchActive` | the keys as data |

### One hit outside the manager: `./search-hit`

`FileSearchHitRow` and `FileSearchHitTile` (`FileSearchHitRowProps`, `FileSearchHitBlockProps`, `FileSearchHitTileProps`) draw one hit from
plain props (`FileSearchHitData`: `name`, `placePath`, `thumbnailUrl`, `isPicture`, `isBelowCut` and the drive's
answer fields of `FileSearchHitTextFields`: `rankClass`, `matchedBy`, `nameHighlights`, `passage`,
`passageHighlights`, `page`, `pageKind`, `line`, `meaningMatchText`, `translatedTerm`, `matchedPart`: `PASSAGE` or
`DESCRIPTION`, null for a name hit). No store, no router, no provider, no other entry
of the package: a chat widget or a canvas of the agents draws a drive's search answer exactly like the file manager.
Texts come in as `labels` (`FileSearchHitLabels`, default `DEFAULT_FILE_SEARCH_HIT_LABELS` in English); `icon` /
`badge` are the host's file icon, `picture` replaces the plain `<img>` (the manager passes its queued picture), `showReason={false}` hides the mark; the tile draws its picture whole in its 4:3 box (`imageFit`, `FileSearchHitImageFit`: `contain` default, `cover` fills and cuts; the box carries `data-image-fit`), a row's 52 px square always covers; the root takes any `div` attribute (`role="option"`, `onClick`). Parts:
`FileSearchMarkedText` (`FileSearchTextRange` in UTF-16 code units, as the service sends them),
`FileSearchReasonMark`, `FileSearchPlacePath`, `FileSearchMiddleTruncatedText` (the tile's one-line name cut in the middle,
the end visible and shrinking only after the head, never out of its box; a host grid of tiles gives them one minimum
width and lets the pane decide the columns, as the file search does with `repeat(auto-fill, minmax(108px, 1fr))`; pure `fileSearchMiddleTruncatedSegmentsOf`); pure `fileSearchReasonOf` (`FileSearchReason` or `null`
when nothing matched — a filter-only answer shows no mark; kinds `FileSearchReasonKind`: name, content, meaning,
`description` "In the description", `translation` "via translation: eye"),
`fileSearchLocationOf` (`FileSearchLocation`, `FileSearchLocationKind`), `fileSearchTextSegmentsOf`
(`FileSearchTextSegment`), `FILE_SEARCH_RANK_CLASSES` (`FileSearchRankClass`); `FileSearchPassageView` is one match.

## One search over every area

Kept for hosts without `search` (deprecated: pass `search` instead; with both, `search` wins).


`FileManager` `areaSearch` (`FileAreaSearchOptions`: `scopes`, `useAreaSearch(request)`, `contentSearch`) puts
"Search in all places" into the page header (`/` focuses it, Escape clears it). While it holds words or a filter, the
main column shows `FileAreaSearchResults`: scope, type, changed range, size, "Also search in the file content" (on by
default), a summary line, then one group per area with its hits ("Show in its folder", download), its own "Load more",
and what it could not do (still searching; not searched, with a host link such as "Reconnect"; filters it did not
apply). Nothing waits for a slow area.

| Symbol | Role |
|---|---|
| `FileAreaSearchOptions.useAreaSearch` | the host's hook: called on every render with the request (`null` while nothing is searched); its identity must stay stable (module scope or `useMemo`); it asks each area on its own and answers the groups as they arrive |
| `FileAreaSearchState` | what the hook answers: `groups` of `FileAreaSearchGroupView` (one area: `name`, `origin`, `status`, `hits` of `FileAreaSearchHitView`, `hasMore` / `onLoadMore`, `note` (why it answered nothing or what it could not do), `action` (a next step such as "Reconnect", an app path of the host)) |
| `FileAreaSearchValues` | the URL values (keys `sq`, `sscope`, `sfamily`, `sfrom`, `sto`, `ssize`, `scontent`, kept with the manager's other URL keys) |
| `fileAreaSearchRequestOf(values, options)` | the `FileAreaSearchRequest` of the URL values, `null` without words or a filter |
| `isFileAreaSearchRequestActive(request)` | whether a request asks for anything; a blank one runs no search |
| `FILE_AREA_SEARCH_SIZES` / `FileAreaSearchSize` | the size choices as byte bounds (`small` up to 1 MB, `medium` 1 to 25 MB, `large` over 25 MB) |
| `reduceFileAreaSearch(state, event)` | the next `FileAreaSearchProgressMap` (by area key, each a `FileAreaSearchProgress`: hits, more, `FileAreaSearchStatus` `searching` / `done` / `error` / `unavailable`) for a `FileAreaSearchEvent`; events of an area outside the request are ignored. A host search hook builds its state with it |
| `summarizeFileAreaSearch(state)` | the `FileAreaSearchSummary` of the line above the groups: hits, areas with hits, still searching, not searched |
| `FileAreaSearchResultsProps` | the props of `FileAreaSearchResults` for a host that places the results itself |

## Origin, access and agent path of a file

`FileView` fields the details drawer and the lists draw:

- `originLabel`: a chip on the card and in the list's status column ("Copy from …").
- `origin` (`FileOriginView`: `facts` of `FileOriginFact` (`id`, `label`, `value`, `hint`, already translated), `links` of
  `FileOriginLink` (`label`, `href`), `note`): the drawer card "Origin". Only `https://` links become an `href`: `safeHttpsLinkOf(link)`
  answers the link or `null`.
- `accessLabel`, `accessTone`, `accessNote`: "Your access" in the same card.
- `agentPath`: "Path for the agent", copyable (the path the host's agent uses for this file).

## Files without a size

`FileView.hasNoSize` (a provider's native document has no bytes of its own): cards, table, picker and drawer draw "—",
never "0 B"; the viewer's facts leave the size out while no version is shown. `fileSizeLabelOf(file)` is the label the
manager draws; use it in host cells for the same rule.

## Viewer head in a host row

`FileViewer` `headerContainer`: the head (name, facts, version, Edit, Download, `actions`) is portalled into that
element, e.g. a canvas pane's title row beside its close button, so the two do not stack.

## Traps

- `useAreaSearch` with a new identity per render restarts every area's search: define it at module scope or memoise it.
- The search keeps its state in the URL keys `sq` … `scontent` (renamable with `urlKeys`); a host page that uses the
  same names for its own state collides with them.
- `renderAreaLock` returning `null` means "readable": the list is drawn and its read hooks are called.
