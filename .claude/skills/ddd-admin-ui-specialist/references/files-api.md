# `./files`: the Finder-like file manager, API by purpose

Contents: breaking changes for hosts · adapter contract · components · constants and types · hook · pure helpers ·
list props of `./list` · theme roles · upload name question · trash over every area · version trash.

The blocks and helpers behind the file manager's area head, lists, selection, context menus, filters and remembered
choices. `FileManager` wires all of them; a host uses them directly only for its own surface (a pane, a custom
toolbar, its own cells). Everything below is exported from `@mgamadeus/ddd-admin-ui/files`.

## Breaking changes for hosts (0.13.0)

- **`FileFamily` gains `CODE`** (label "Code": source files, before `TEXT`). A `switch` or a `Record<FileFamily, …>`
  that names every family must handle it (TypeScript reports the gap).
- **`FileListOrder` gains `updated`, `kind`, `extension`, `status`, `uploader`** (`FileListOrder` is now
  `FileListOrderKey`, the members of `FILE_LIST_ORDERS`). An adapter that maps the order to its API, and an exhaustive
  `switch`, handle them or leave them out of `filters.orders`. The URL `order` holds `key:direction` (`name:asc`); a
  bare key still reads.
- **Remembered choices: `FileManagerProps.preferencesStorageKey`** (a `localStorage` key; default
  `DEFAULT_FILE_LIST_PREFERENCES_KEY` = `ddd-admin-ui.file-manager.files`, `null` remembers nothing). A host with
  several managers builds one key per manager with the provider's `storageKey('file-manager', <id>)`. A build that
  passed `preferencesId` renames the prop (there is no `preferencesId`: `./files` may not import the provider).
- **The navigator shows no folder tree under the areas any more**: folders are walked through the list and the
  breadcrumbs.

## Adapter contract (types of `fileManagerAdapter.ts`)

| Need | Adapter part | Types |
|---|---|---|
| one write over files and folders (a mixed selection) | actions `moveEntries`, `trashEntries` (optional; without them files and folders go one by one) | `FileEntriesInput`, `FileEntriesMoveInput` |
| "Copy to …" (this area or another) | action `copyEntries`; capability `copyAcrossAreas.useCopyTargetAreas` (absent: the move targets, else the open area) | `FileEntriesCopyInput` (`targetAreaKey`), `FileCopyAcrossAreasCapability` |
| "Download as ZIP" | action `downloadEntries`: the manager opens `downloadUrl` and names what was left out | `FileArchiveView` |
| what a bulk write did | `moveFiles`, `trashFiles`, `restoreFiles`, `purgeFiles`, `emptyTrash` and the `*Entries` actions may answer it (`void` = all done): `doneCount`, `skipped`, `notice` | `FileEntriesResult`, `FileSkippedEntry` (id or path + reason), guard `isFileEntriesResult` |
| why a list failed (Try again, Check again, back to the area's root) | `FileListState.failure` | `FileListFailure` (`kind`: `unavailable`, `folderMissing`, `noAccess`; translated `title`, `description`) |
| "Uploaded by" filter choices | `filters.uploadedBy`, `filters.useUploaders` (asked once the filter popover opened) | `FileUploadersQuery`, `FileUploadersView`, `FileUploaderView` |
| numbers in the type menu | `filters.useTypeCounts` (asked only while the menu is open) | `FileTypeCountsView`; build it with `fileTypeCountsOf` |
| search and filters over an open folder's subtree | `filters.subtree`: the query carries `folderId` + `recursive` | — |

`FileManagerProps` additions: `areaHead` (a `FileAreaHeadView` per open area: with it the manager draws
`FileAreaHeader` instead of the page frame and title row), `areaMenuActions` (host entries of an area's menu,
`FileAreaMenuAction`), the third view of `FileManagerView` (`compact`, `?view=compact`), `preferencesStorageKey`.

## Components

| Block | What | Props / types |
|---|---|---|
| `FileAreaHeader` | the head of an open area on the page ground: tile, eyebrow, title, chips, facts, actions, pill crumbs with copy-path, usage meter or live line, write lock; in a narrow column the actions wrap below and the title stays one line with an ellipsis | `FileAreaHeaderProps`, `FileAreaHeadView` |
| `FileAreaTile` | the 48 px type tile of an area in its tone | `FileAreaTileProps`, `FileAreaTileView`, `FileAreaTileKind`, `FileAreaTileTone` |
| `FileListToolbar` | one search field with Here / Everywhere (named "Search files" / "Search in this folder and its subfolders" from 0.20.0, keys `Search files__file-search`, `Search files…__file-search`, `Search in this folder and its subfolders__file-search`: what it searches — names only, or names, words and meaning — is the adapter's `query` handling; the keys `Search file names` / `Search file names…` are gone, a host's own translations of them move), the type menu with counts, the Filter pill (dates, uploader), the column button, the view switch | `FileListToolbarProps`, `FileListToolbarSearch`, `FileListToolbarView`, `FileSearchScope` |
| `FileFilterChips` | the active filters as chips with ×, "Reset all" | `FileFilterChipsProps`, `FileFilterChipView` |
| `FileStateNotice`, `FileListLoading` | loading, error, nothing found, empty (with upload / read-only), empty trash | `FileStateNoticeProps`, `FileStateNoticeTone`, `FileListLoadingProps` |
| `FileAreaSettingsDialog` | an area's title (editable, or locked with a reason and a link) and facts; `MAX_FILE_AREA_TITLE_LENGTH` (120) | `FileAreaSettingsDialogProps`, `FileAreaSettingsFact` |
| `FileCompactList` | the compact view: 30 px rows, folders open in place, keyboard, ⌘ / Ctrl and Shift selection; keys `compactFileKey`, `compactFolderKey` (`folder:<id>`) | `FileCompactListProps`, `FileCompactEntry`, `FileCompactSelectionChange` |
| `FileSelectionBar` | the floating bar of a selection (ZIP, move, delete; lifted by the role `--file-selection-bar-offset`) | `FileSelectionBarProps`, `FileSelectionBarAction` |
| `FileMenuAtPoint`, `FileMenuHead` | a menu at a point (right click, ContextMenu key, Shift+F10) and its head row; surface `FILE_MENU_CONTENT_CLASS` | `FileMenuAtPointProps`, `FileMenuAnchor`, `FileMenuTarget` |
| `FileMenuItems`, `EntriesMenuItems`, `FolderMenuItems`, `AreaMenuItems`, `BackgroundMenuItems` | the entries of a file / selection, a mixed selection, a folder, an area of the navigator, the list's empty space | `FileMenuItemsProps`, `EntriesMenuItemsProps`, `FolderMenuItemsProps`, `AreaMenuItemsProps`, `BackgroundMenuItemsProps`, `FileMenuActions`, `FileMenuShortcut`, `FileAreaMenuAction` |
| `FileColumnsButton`, `FileColumnMenuItems`, `FileColumnMenuAtPoint` | the column chooser (toolbar button, right click on a header) | `FileColumnMenuProps`, `FileColumnMenuAtPointProps` |
| `FileTypeIcon` | the one icon set (folded sheet with a coloured band: PDF, W, X, P, MD, …); `FileFamilyIcon` draws it | `FileTypeIconProps` |
| `FileNameText`, `FileDateText`, `FileExtensionText`, `FilePersonText` | list cells: name shortened in the middle (the head keeps its ellipsis, the end shrinks only after it, never out of the cell), "Today, 09:12", extension in monospace, first name with the full name as tooltip | `FileNameTextProps` |
| `FileOriginMark` | the quiet "Copy of …" icon with a tooltip | — |
| `FILE_TILE_SELECTED_CLASS`, `FILE_NAVIGATOR_ROW_CLASS`, `FILE_NAVIGATOR_ICON_CLASS` | a selected tile; a host's own row in the navigator (`footer`, `bottom`) with the shell's nav row look | — |

## Constants and types

| Constant | Meaning |
|---|---|
| `FILE_LIST_ORDERS`, `FILE_LIST_COLUMNS`, `FILE_LIST_COLUMN_LABELS` | sort keys; columns of the table and compact list (`name` always); their headers (`m()` keys with context) |
| `DEFAULT_FILE_LIST_COLUMNS`, `COMPACT_FILE_LIST_COLUMN_ORDER` | the default columns per view; the compact list's column order |
| `FILE_TYPE_FILTERS`, `FILE_TYPE_FILTER_LABELS` | the type menu's choices (families plus `FOLDER`) and their names |
| `EMPTY_FILE_LIST_PREFERENCES`, `DEFAULT_FILE_LIST_PREFERENCES_KEY` | nothing remembered; the default storage key |

Types: `FileListColumn`, `FileListOrderKey`, `FileSortDirection`, `FileListSort`, `FileTypeFilter`, `FileListView`,
`FileListPreferences`, `FileListViewPreferences`, `FileListPreferencesState`, `FileFilterChip`, `FileFilterUrlKey`
(URL keys `types`, `by`, `ufrom`, `uto`, …), `FileListStateKind`, `FileKind`, `FileKindGlyph`, `FileKindSource`,
`FileKindTone`, `FileKindTranslate`, `FileNameParts`, `FileDateOptions`, `FileSelectionState`, `FileSelectionClick`,
`FileSelectionRuns`, `FileSelectionRunPosition`, `FileTypePolicy`.

## Hook

`useFileListPreferences(storageKey)` returns a `FileListPreferencesState` (`preferences`, `rememberView`,
`rememberSort`, the columns per view): reads after hydration, a refused write still holds for the visit.

## Pure helpers (no React; tests and server code)

| Purpose | Helpers |
|---|---|
| sort | `nextFileListSort` (same column reverses), `defaultFileSortDirectionOf` (names A–Z, dates and sizes newest / largest first), `fileListOrderOfColumn`, `isFileListOrder`, `parseFileListSort` / `formatFileListSort` (`name:asc`), `compareFileNames` (natural), `sortFoldersForList` |
| type filter | `parseFileTypeFilters` / `formatFileTypeFilters` (`PDF,IMAGE`), `familiesOfTypeFilter` (images take `VECTOR`), `fileTypeFilterRequestOf`, `fileTypeCountsOf` |
| columns and preferences | `visibleFileListColumnsOf`, `fileListColumnOrderOf`, `parseFileListPreferences` (never throws) / `formatFileListPreferences` |
| area head and states | `fileAreaUsageMeterOf` (share and tone, warning from 90 %), `fileFilterChipsOf`, `clearedFileFilterValuesOf`, `fileListStateOf`, `defaultFileAreaTileToneOf` |
| area labels | `fileAreaGroupLabelBesideNameOf` (the group label beside an area's name in a picker, `null` when it only repeats the name, trimmed and case ignored; `MoveDialog` uses it, a host's own place picker should too) |
| navigator | `shownEntriesOfSection` (first entries, "more" ones while open, dimmed ones), `fileAreaMarkOf` (initials of the first two words) |
| kinds and labels | `fileKindOf`, `fileKindLabelOf` ("PDF document", context `file-kind`; a `typeLabel` wins), `folderSizeLabel` (entry count, never "Folder"), `fileNamePartsOf`, `personShortNameOf`, `fileDateLabelOf`, `fileDateTimeLabelOf` |
| selection | `nextFileSelection` (click, ⌘ / Ctrl toggle, Shift range over the rows as shown), `fileSelectionRunsOf` (one surface per run of selected rows), `fileSelectionSummaryOf` (what a selection holds) |
| menus and keys | `contextMenuHandlersOf` (right click and keyboard to one open call), `keyboardMenuAnchorOf`, `isContextMenuKey`, `isFileShortcut`, `fileMenuShortcutText` (`⌥⌘C` on a Mac, `Ctrl+Alt+C` elsewhere), `isApplePlatform` (client only) |
| transfers | `acceptsFilesOfPolicy(FileTypePolicy)` builds a `FileExportTarget.accepts` rule from a target's type policy |

## Props added to existing blocks

- `FileCard` / `FolderCard`: `onSelectClick`, `selected`, `onOpenMenu`; `FileCard` `kindLabel`.
- `MoveDialog` `mode="copy"` (its own folder is a target, "Copy here"); `QuotaPill` `variant="meter"`;
  `FileBreadcrumbs` `variant="pills"` with `leadingIcon`, `onCopyPath`.
- `FileExportTarget` `countLabel` (an ICU plural for a selection the target takes only part of; the rest is named as
  skipped) and `acceptHint`.
- Navigator: `FileAreaSectionView` `showCount` / `visibleLimit` / `moreLabel`; `FileAreaGroupView` `mark` / `iconNode`
  / `showCount` / `startsCollapsed` / `tooltip`; `FileAreaRefView` `dimmed` / `badge` / `depth` / `tooltip` /
  `leadingCrumbs`; `FolderTreeNavigator` `bottom`, `showOverviewEntry`; `FileAreaTreeEntry.isCollapsible` (true for
  connections; false for a group with an own area and no other areas). The rows take the shell's nav row classes (`NAV_ROW_CLASS`, `NAV_ROW_ACTIVE_CLASS`, now in
  `src/logic/pure/navClasses.ts` so `./files` need not import the shell).

## List props of `./list` the file views use

`EntityListTable` / `EntityListBody` `onRowClick(row, RowClickModifiers)` (`toggle` = ⌘ / Ctrl, `range` = Shift),
`rowActivation`, `onHeaderContextMenu`; `EntityListBody.renderGridItems`.

## Theme roles

Optional `--file-selection` / `--file-selection-strong` (the selection run), `--file-selection-bar-offset` (above a
host's bottom dock), `--switch-on` / `--switch-on-foreground` (`Switch`; default the check roles).

## Upload name question (0.14.0)

Adapter action `checkUploadNames(FileUploadNamesInput { areaKey, folderId, names })` answers one `FileUploadNameCheck`
per name (`name`, `isTaken`, `keepBothName`, `isFolder`, whether a version can be added). The queue
(`useFileUploadQueue`) asks it before any byte is sent, in chunks of `uploadNameChunksOf(names, UPLOAD_NAME_CHECK_LIMIT)`
(100); items wait as `checking`, a skipped one ends as `skipped`. `UploadConflictDialog` (`UploadConflictDialogProps`)
asks one `UploadConflict` at a time; the choice is a `FileUploadConflictChoice` (`version`, `keepBoth`, `skip`), kept in
`UploadConflictDecisions` (a map by name, "apply to all" answers the rest).

| Helper | Purpose |
|---|---|
| `uploadConflictChoicesOf`, `isUploadConflictChoiceOffered` | the choices of a conflict ("New version" only where the check allows it; a folder offers no version) |
| `currentUploadConflictOf`, `remainingUploadConflictsFor`, `answerUploadConflict`, `skipUnansweredUploadConflicts` | the dialog's state steps: next unanswered, those still to ask, record an answer (optionally for all), close with Skip for the rest |
| `uploadResolutionOf(check, choice)` | the `FileUploadResolution` the upload input carries (`{ kind: 'version', fileId, baseVersionId }` or `{ kind: 'keepBoth', name }`; `null` for Skip) |

The upload tray and the selection bar sit above floating bottom chrome: the host sets the token
`--floating-foot-inset` (`uploadTrayLayout.ts`); table rows are square (`TABLE_ROW_CLASS`, `TABLE_RUN_CLASS`).

## Scan state in the upload tray

With `scansUploads` (the manager passes `features.malwareScan`), a finished upload's line names the check's state:
being checked, released, blocked (malware or a type the area refuses), check failed. `UploadTray` reads it from
`currentFileOf(fileId)`, the uploaded file as the list shows it (the same data as its row and scan badge), else from the
upload's answer. `FileManager` passes it from `useUploadedFileViews(uploads.items, files.items)`: the open list's rows,
refreshed by the adapter's own polling (no polling of the tray); a file of another folder keeps its last view. Pure
parts: `uploadedFileScanStateOf(file)` (`UploadedFileScanState`: an upload that became a new version is judged by that
version; only `CLEAN` and `SKIPPED` read as released, a state the package does not know as being checked) and `mergeUploadedFileViews(previous, uploadedFileIds, listedFiles)` (`UploadedFileViews`, empty
`NO_UPLOADED_FILE_VIEWS`). A host that mounts `UploadTray` on its own passes `currentFileOf` from its list.

## Server-made pictures: tiles and the preview

`FileView.tileUrl` (about 960 px) and `FileView.previewUrl` (about 2048 px) are pictures the server made of the current
version, also for types the browser cannot show (HEIC, SVG). `fileTileUrlOf(file)` (grid tiles: tile, else thumbnail),
`fileThumbnailUrlOf(file)` (small slots such as a picker row: thumbnail, else tile), `filePreviewDirectUrlOf(file,
kind)` (the preview of kind `image` shows `previewUrl` without asking `getDownload`). `filePreviewKind(file)`: an image
is `image` when the browser shows its type or `previewUrl` is set; a `thumbnailUrl` alone no longer makes a HEIC an
inline picture (changed in 0.18.0: such a file shows its icon in the preview unless the adapter passes `previewUrl`); an
SVG is `sanitized-image` with `hasSanitizedImage`, else `image` with `previewUrl`, else `none`. `FilePreview` judges an
older version (`versionId`) without `previewUrl`, so its picture is only fetched when the browser shows its type.

**First lines of a text file.** `FileView.previewExcerpt` (optional, plain text, at most 8 lines / 600 characters)
is drawn on a grid tile or card without a picture as a text node in a monospace `<pre>` (`data-slot="file-tile-excerpt"`,
clipped, type badge kept), never as markup or Markdown; a picture wins. `fileTileExcerptOf(file)` answers what a tile
draws (null for a folder, a file with a tile picture or a blank excerpt; cut to `FILE_TILE_EXCERPT_MAX_LINES` and
`FILE_TILE_EXCERPT_MAX_CHARACTERS`). Office documents with a first-page picture (`tileUrl`) show it like a PDF.

**Whole pictures, never cropped.** A tile (and a trash card) draws its picture in a media box of a fixed
4:3 shape (`FILE_TILE_MEDIA_ASPECT_CLASS`) with `object-contain`, centred on the tile's ground: the whole picture, no
side cut off; a PDF or Office file shows its whole first page, not its top strip. `FileTileImageFit` (`contain`
default, `DEFAULT_FILE_TILE_IMAGE_FIT`; `cover`) is the one switch: `FileManager tileImageFit` passes it to its tiles,
the trash cards and the file search (`FileSearch tileImageFit`: the picture grid's tiles and the preview column);
`FileCard tileImageFit` for a host's own tile. `cover` restores the earlier look (the picture fills the box and is
cut; a page keeps its top). The media box carries `data-slot="file-tile-media"` and `data-image-fit` (a CSS hook);
`fileTileImageClassOf(file, fit)` answers the `<img>`'s classes. The grid fills by width, not by column counts
(`FILE_TILE_GRID_CLASS`: `repeat(auto-fill, minmax(min(100%, var(--file-tile-min-width, 200px)), 1fr))`, grids marked
`data-slot="file-tile-grid"`): a wider manager gets more tiles, never flat strips (columns = floor((width + 12) / (min +
12)) with the 12 px gap: at the 200 px default a 390 px phone 1, a 444 px file area 2, a 1080 px manager 5, 1440 px 6).
The minimum is the CSS custom property `--file-tile-min-width` (`FILE_TILE_MIN_WIDTH_VARIABLE`; unset 200 px,
`FILE_TILE_MIN_WIDTH_PX`, listed in `tokens.json`): a host sets it on the manager or an ancestor, e.g. lower where a
side menu and a place navigator leave a narrow file area. `fileTileSizesOf` needs no change for it: it sizes `srcset`
by the measured cell, whatever the minimum. Left covering on purpose: the search rows' 52 px squares (a mark beside the name, not the
picture to judge). The drive's TILE and THUMBNAIL keep the picture's own shape (scaled to the long edge, never cut).
Since 0.26.0 this is the default (a visible change on update); a host that wants the cut pictures back passes
`tileImageFit="cover"`. The box shape and the grid have no prop: the tile minimum is `--file-tile-min-width`; a host that
needs a fixed tile height or fixed column counts styles `[data-slot="file-tile-media"]` / `[data-slot="file-tile-grid"]` in its own CSS.

**Several sizes of a tile picture.** `FileView.tileSources` (`FileTileSource`: `url`, `width`, `height`; optional)
lists the sizes the server made of the same picture, e.g. its 320 px thumbnail and its 960 px tile picture. With two or
more, the grid tile draws `srcset` (`fileTileSrcSetOf(file)`: smallest first, one URL per width) and `sizes`
(`fileTileSizesOf(file, cellWidth, cellHeight, fit)`: the width the picture is drawn at in the cell its placeholder
measured), so the browser loads the smallest size that fills the drawn picture at the screen's pixel density. `contain`
(default): a picture taller than the cell's shape (a portrait, a page) is drawn narrower than the cell and counts only
that width; `cover`: a wide picture in a flat cell counts its overflowing width. `src` stays `fileTileUrlOf(file)`. A URL with white space or
a comma, or a size without pixels, is left out; fewer than two sizes, or an unmeasured cell: `src` alone, as before.
The adapter fills `tileSources` only with pictures it knows the size of (never an original of unknown size).

**A busy host (0.19.0).** The grid loads at most `FileManagerProps.imageLoadConcurrency` pictures at once (default
`DEFAULT_IMAGE_LOAD_CONCURRENCY` = 8, `null` = no cap); a tile asks for its slot only once it comes near the viewport,
so the lazy loading stays. A tile, a picker tile, a file search hit (0.22.0) and the preview retry a failed load after `IMAGE_LOAD_RETRY_DELAYS_MS`
(1 s, 2 s, 5 s, 10 s) with a fresh `<img>` of the same URL (no cache-busting parameter: the URLs may be signed tokens), then
show the family icon (the preview: "This image could not be shown."). An `<img>` error carries no status, so every
failure counts; a drive that answers 503 / 429 with `Retry-After` needs nothing more. A load that neither loads nor
fails within 20 s gives its slot back. `FileCard` outside a `FileManager` retries without a cap.

## A newest version above the limit of the malware check

A file whose newest version is not current shows its state (`newestVersionStateOf(file)`, `FILE_NEWEST_VERSION_STATE`):
being checked, check failed, refused by the type rules, malware found, or `tooLargeForCheck` — `newestVersionStatus`
`BLOCKED` with `newestVersionReasonCode` `FILE_SCAN_LIMIT_REASON_CODE` (`SCAN_TOO_LARGE`): stored but locked until the
check takes its size; the drive checks it by itself once its limit allows. The line under the banner
(`newestVersionDetailPartsOf(file, versionText, limitText)`) names the version and, for that state, the limit
(`newestVersionScanLimitBytes`, formatted with `formatBytes`); a reason that came with a code is never shown as the
server's raw text, a reason without a code still is. An adapter fills `newestVersionReasonCode` and
`newestVersionScanLimitBytes` when its API knows them; without them the banner is the type refusal's as before.

## Trash over every area (0.14.0)

Capability `trash.useTrashOverview(query: FileTrashOverviewQuery)` returns a `FileTrashOverviewState` (areas as
`FileTrashAreaView`, entries as `FileTrashEntryView`, `hasMore` / `loadMore`); actions `restoreTrashEntries`, optional
`purgeTrashEntries` and `emptyTrash`. `FileTrashOverview` (`FileTrashOverviewProps`) draws it; the area filter is a
`FileTrashAreaFilter` (an area key, `null` = all areas). Feature `trashOverview`. `FolderTree` `trashWithoutArea` keeps
the Trash row without an open area; `FileAreaRefView.trashExcluded` (a connected drive) opens the trash with the filter
"All areas".

| Helper (`fileTrash.ts`) | Purpose |
|---|---|
| `initialTrashAreaFilterOf(openAreaKey)` | the filter preset to the open area |
| `trashEntriesOfFilter`, `trashEntriesByArea` | entries under a filter; grouped by area |
| `trashAreasToEmptyOf` | the areas the reader may empty (named in the confirmation) |
| `trashOriginTargetOf`, `isTrashOriginOpenable`, `trashOriginPathOf` | where "Original location" leads, whether it can open (the folder still exists), its path text |
| `trashRestoreGoesToRoot` | restore lands in the area's root because the folder is gone (the message says so) |

## Version trash (0.14.0)

Action `trashVersion` (feature `trashVersion`); `FileVersionView.canTrash` and `trashRefusal`
(`FileVersionTrashRefusal`: `current`, `latest`, `noRight`, `locked`). The versions card offers "Delete version" where
`canTrash` is true and explains the refusal otherwise.

## Files from the device: paste and folders (`fileIntake.ts`, 0.15.0)

One reader for every place that takes files (the file manager, a host's chat input or own screen), pure, no React:

| Export | Purpose |
|---|---|
| `readTransferredFiles(transfer, options?)` | the files of a drop or a paste as `FileIntake` (`files: IntakeFile[]` with `folderPath`, `unreadableNames`, `truncated`); a dropped folder with all its subfolders (`webkitGetAsEntry`). Call it inside the event handler: it reads the items before its first wait |
| `readPickedFiles(fileList, options?)` | the files of a file input; with `webkitdirectory` each file's folders come from `webkitRelativePath` |
| `FileIntakeTransfer`, `FileIntakeOptions` | the part of a `DataTransfer` the reader takes (`types`, `items`, `files`: a drop's `dataTransfer`, a paste's `clipboardData`, or a test double); `maxFiles` (default `FILE_INTAKE_MAX_FILES`) |
| `isPasteOfFiles(clipboardData)` | a paste of files, not text: a copy out of an office program or a web page (text with a picture of it) stays text |
| `transferCarriesFiles(transfer)` | a drag or paste carries files from outside the page |
| `intakeFolderPaths`, `intakeFilesByFolder`, `intakeFolderKey`, `intakeFolderDepth`, `intakeTopFolderNames` | the folder plan: folders parents first, the files per folder (`''` = loose files) |
| `FILE_INTAKE_MAX_FILES` (1000), `FILE_INTAKE_IGNORED_NAMES` | the limit of one intake; system files a folder carries (`.DS_Store`, `Thumbs.db`, `desktop.ini`, `.localized`, `._*`) |

What a browser allows: a drop hands over folders; a paste hands over files but a copied folder only as a name
(reported in `unreadableNames`, never uploaded as an empty file). The reader probes every file without a type by
reading its first byte (`file.slice(0, 1).arrayBuffer()`): a read that fails marks a folder. The size is no sign (APFS
folders report any size). `truncated` is set only by a file after the limit, never by a system file. `FileManager` uses
all of it: paste while the focus is not in a text field, a dialog, an alert dialog or a menu over the manager (one
selector for its keys and its paste, `fileManagerOverlays.ts`), folders by drop and by "Upload folder" (one list of
upload actions, `fileUploadActions.ts`, drawn by the page actions, the area head and its empty folder: not offered
in a link tab or a filtered list, greyed out while uploads are off and in a folder at `maxFolderDepth`), created
through `createFolder` (an existing folder of that name in the same place takes the files), refused in a link tab, in
a filtered list and beyond `maxFolderDepth`. The refusal is decided before anything is queued: the files handed over
loose still go into the open folder and one note says the folders did not. Only folders that hold files are created:
an empty folder is not. A folder that cannot be created is named by its path in a note (with "it and its subfolders"
when it has some, the server's reason beneath); its files and subfolders are left out.

The chat entry of `@mgamadeus/ddd-agents` (`./chat`) loads no optional peer and carries its own copy of the paste rules (`pasted-files.ts`): a change of `isPasteOfFiles`, of the ignored names or of the folder probe lands in both packages.

## Folder delete dialog counts (0.15.2)

The dialog names what a folder delete takes along. Optional adapter action `countFolderContents(folderId)` answers a
`FolderContentCount { fileCount, folderCount }` for the whole subtree (files not trashed; folders below, the folder
itself not counted); the manager asks it before the dialog opens, and on a failure or after
`FOLDER_CONTENT_COUNT_TIMEOUT_MS` (4 s) counts from the tree instead. The tree count (`folderDeleteContentFromTree`,
internal `folderDelete.ts`) reads `FolderView.fileCount`, else `entryCount` less the folders directly inside; a folder
of the subtree with neither makes the file count unknown, and the dialog then names no number ("The files in this
folder … move to the trash"). A missing count is never read as 0. An answer after the timeout is dropped (the
adapter's request is not cancelled), and the count is asked anew on every delete, so nothing is cached between deletes.
One folder delete runs at a time: a second delete while one counts, confirms or deletes is ignored, and a manager
unmounted during the count opens no confirm.

## AI description of a picture in the drawer (0.25.0)

`FileDetailView.aiDescription` (`FileAiDescriptionView`: `text`, `generatedAt`, `model`, `languageCode`) is what a
vision model saw in the picture (a machine caption, e.g. ddd-clouddrive 2.22.0 from drive service 3.17.0). The drawer
reads it from the file's detail (`useFile`), so it shows also when the file was not opened from a search: a block of
its own under the preview, titled "Description (AI)" (text key `Description (AI)`, context `file-ai-description`), with
the mark "AI-generated" (same context; the model as its tooltip) and the date (`formatDateTime`). The text is model
output: rendered as one plain text node (line breaks kept, `lang` from `languageCode`), never as HTML or markdown.
`fileAiDescriptionOf(detail)` answers the trimmed view or null; null or an empty text draws no block. An adapter
without the field is unchanged.

## A download or preview that waits (0.25.0, 0.25.1)

`FileDownloadOptions.onWaiting(notice)` (`FileDownloadWaitingNotice`: `text`) is the adapter's way to say that the link
does not exist yet (a connected drive's file whose malware check still runs: ddd-clouddrive answers `SCAN_PENDING` and
asks again). The adapter calls it once when the wait starts and the function it returns when the wait ends; the
manager also ends it when `getDownload` settles. Meanwhile the drawer's Download is disabled with a spinner, labelled
"Being checked – the download starts by itself" (context `file-download`), until the download starts
(`FileDrawer` `isDownloadWaiting`; the manager keeps the waiting files with `fileDownloadWaitingIdsWith()` /
`isFileDownloadWaiting()`, `fileDownloadWaiting.ts`). An adapter that never calls it is unchanged.

The preview box asks the same way (0.25.1): `FilePreview` passes `onWaiting` with every `getDownload` (the preview,
`PDF_RENDITION`, `SANITIZED_IMAGE`). While the adapter waits it draws `FilePreviewWaiting` (`FilePreviewWaitingProps`:
`file`, `text`, `layout`) — the file's icon, a turning spinner (`animate-spin`) and the adapter's line ("Being checked –
the preview opens by itself"; null: "The preview is being prepared …") with `role="status"` — and shows the file as
soon as `getDownload` answers; a refusal shows its reason. The adapter owns the polling and its limit; the box never
says "try again" while it waits. A `pending` answer (a rendition the server converts) keeps the box's own poll (every
3 s) and shows the same waiting box with its own line. The first `getDownload` shows a Skeleton for its first moment;
still unanswered after about a second (`FILE_PREVIEW_SLOW_REQUEST_MS` of `filePreviewLoading.ts`, internal) the box
switches to the waiting box with its own line, so a slow first answer (a large file a connected drive fetches before
it answers) never leaves an empty box, and a fast one never flashes a spinner (0.25.2). With ddd-clouddrive 2.24.0
the first preview of a large connected-drive file answers `pending` at once (`reasonCode` FETCH_PENDING on the route)
while the server fetches the bytes: the box shows the waiting box and polls until the next answer (SCAN_PENDING with
the adapter's line, the conversion, or the file).
No new text key: the adapter's line comes translated, the box's own line existed before. Pairs with ddd-clouddrive
2.22.1, whose adapter reports the wait of a connected drive's Office or native-document preview; with an older
ddd-clouddrive that preview answers 400 `SCAN_PENDING` and the box shows the refusal's "Try again in a moment".
