# File manager with many areas: navigator, overview, search, origin (`./files`)

What `FileManager` offers a host whose file areas come from several places (the own drive, team spaces, connected
drives of external accounts). All of it is optional; a manager without these props looks as before.

Contents: [Navigator](#navigator) · [Overview, area head, area lock](#overview-area-head-area-lock) ·
[One search over every area](#one-search-over-every-area) · [Origin, access and agent path of a file](#origin-access-and-agent-path-of-a-file) ·
[Files without a size](#files-without-a-size) · [Viewer head in a host row](#viewer-head-in-a-host-row) · [Traps](#traps)

## Navigator

`FileManager` `navigator` (`FileAreaNavigatorOptions`: `sections`, `groups`, `collapseAbove`, `footer`) draws the
areas from `md` as a navigator on the left: a filter field, sections in the given order, groups collapsed above a
count, connection nodes (always open, second line, state dot; a connection without areas says so). The open area's
folders sit under its row; arrow keys move between rows. With a navigator, `renderAreaPicker` is drawn only below `md`.
A `group` may name its own area (`FileAreaGroupView.areaKey`, one of its areas): its row opens that area like an area
row, the other areas list below it and the chevron shows only when there are any (`FileAreaTreeEntry.ownArea`,
`isCollapsible`); `accessIconKind` / `accessLabel` add a small icon after the label that says who sees it.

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

## One search over every area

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
