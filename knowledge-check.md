# Knowledge check 0.13.0

Version: 0.13.0
Since: v0.12.0

## Changelog entries

All in `./files` unless named; `R` = `.claude/skills/ddd-admin-ui-specialist/references/files-api.md`.

- **Skipped entries of every write are named** (`FileEntriesResult`, `isFileEntriesResult`) — R › Adapter contract
  ("what a bulk write did"); README.md › `./files` "Finder-like lists"
- **Search and filters over an open folder's subtree** (`filters.subtree`, `FileListQuery.recursive`) — R › Adapter
  contract
- **"Copy to …" into other areas** (`copyEntries`, `copyAcrossAreas.useCopyTargetAreas`, `FileEntriesResult.notice`,
  `MoveDialog mode="copy"`) — R › Adapter contract, Props added to existing blocks; SKILL.md row "a Finder-like file
  area"; README.md › `./files`
- **The navigator's rows as the main menu's** (`FILE_NAVIGATOR_ROW_CLASS`, `FILE_NAVIGATOR_ICON_CLASS`,
  `FileAreaTreeEntry.isCollapsible`, nav row classes moved to `src/logic/pure/navClasses.ts`) — R › Components, Props
  added to existing blocks
- **Why a list failed** (`FileListState.failure`, `FileListFailure`) — R › Adapter contract; SKILL.md row; README.md
- **Numbers in the type menu** (`filters.useTypeCounts`, `FileTypeCountsView`, `fileTypeCountsOf`) — R › Adapter
  contract, Pure helpers
- **Area head, toolbar, states and settings** (`areaHead`, `FileAreaHeader`, `FileAreaTile`, `FileListToolbar`,
  `FileFilterChips`, `FileStateNotice`, `FileListLoading`, `FileAreaSettingsDialog`, `QuotaPill variant="meter"`,
  `FileBreadcrumbs variant="pills"`, the pure head helpers) — R › Components, Pure helpers, Props added; SKILL.md row
- **ZIP and bulk results; `preferencesStorageKey`; `--file-selection-bar-offset`** — R › Breaking changes, Adapter
  contract, Theme roles; README.md › `./files` "Breaking in 0.13.0"
- **Menu entries** (Details, Upload files here, Copy to …) — R › Components (`FileMenuItems`, `FolderMenuItems`)
- **List surfaces** (columns and chooser, name / date / person cells, tiles, Finder selection, selection runs,
  `FileSelectionBar`, context menu head and shortcuts, `EntityListTable` `onRowClick` / `rowActivation` /
  `onHeaderContextMenu`, `EntityListBody.renderGridItems`, `RowClickModifiers`) — R › Components, Pure helpers, List
  props of `./list`, Theme roles
- **Navigator as a card** (sections with "N more", groups with marks, dimmed rows, `FolderTreeNavigator.bottom`,
  `shownEntriesOfSection`, `fileAreaMarkOf`; no folder tree under the areas) — R › Props added, Pure helpers, Breaking
  changes
- **Switch roles** (`--switch-on`, `--switch-on-foreground`) — R › Theme roles
- **Finder-like lists** (`compact` view, `FileCompactList`, `FileTypeIcon`, `fileKindOf`, `fileKindLabelOf`,
  `folderSizeLabel`) — R › Components, Pure helpers; README.md › `./files`
- **Context menus** (`FileMenuAtPoint`, the `*MenuItems`, `contextMenuHandlersOf`, `areaMenuActions`) — R ›
  Components, Pure helpers; SKILL.md row
- **Selections with folders** (`moveEntries`, `trashEntries`, `compactFolderKey`) — R › Adapter contract, Components
- **Sort, filters, columns, remembered choices** (new `FileListOrder` keys, `key:direction`, `sortFoldersForList`,
  `compareFileNames`, filter capabilities and URL keys, `useFileListPreferences`, family `CODE`) — R › Breaking
  changes, Constants and types, Hook, Pure helpers; README.md › `./files` "Breaking in 0.13.0"; SKILL.md row
- **Transfers** (`FileExportTarget.countLabel`, `acceptsFilesOfPolicy`, `FileTypePolicy`) — R › Props added, Pure
  helpers
- **Navigator** (`startsCollapsed`, `tooltip`, `leadingCrumbs`, icon kinds, `FileOriginMark`) — R › Props added,
  Components

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `AreaMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `AreaMenuItemsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `BackgroundMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `BackgroundMenuItemsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `COMPACT_FILE_LIST_COLUMN_ORDER` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `DEFAULT_FILE_LIST_COLUMNS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `DEFAULT_FILE_LIST_PREFERENCES_KEY` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `EMPTY_FILE_LIST_PREFERENCES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `EntriesMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `EntriesMenuItemsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_LIST_COLUMNS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_LIST_COLUMN_LABELS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_LIST_ORDERS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_MENU_CONTENT_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_NAVIGATOR_ICON_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_NAVIGATOR_ROW_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_TILE_SELECTED_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_TYPE_FILTERS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FILE_TYPE_FILTER_LABELS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileArchiveView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaHeadView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaHeader` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileAreaHeaderProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaMenuAction` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaSettingsDialog` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaSettingsDialogProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaSettingsFact` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaTile` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaTileKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaTileProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaTileTone` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileAreaTileView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileColumnMenuAtPoint` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileColumnMenuAtPointProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileColumnMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileColumnMenuProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileColumnsButton` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileCompactEntry` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileCompactList` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileCompactListProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileCompactSelectionChange` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileCopyAcrossAreasCapability` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileDateOptions` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileDateText` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileEntriesCopyInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileEntriesInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileEntriesMoveInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileEntriesResult` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileExtensionText` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileFilterChip` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileFilterChipView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileFilterChips` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileFilterChipsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileFilterUrlKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileKindGlyph` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileKindSource` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileKindTone` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileKindTranslate` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListColumn` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListFailure` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileListLoading` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListLoadingProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListOrderKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListPreferences` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListPreferencesState` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListSort` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListStateKind` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListToolbar` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileListToolbarProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListToolbarSearch` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListToolbarView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileListViewPreferences` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileManagerView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuActions` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuAnchor` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuAtPoint` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileMenuAtPointProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuHead` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuItemsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuShortcut` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileMenuTarget` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileNameParts` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileNameText` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileNameTextProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileOriginMark` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FilePersonText` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSearchScope` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionBar` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSelectionBarAction` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionBarProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionClick` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionRunPosition` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionRuns` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSelectionState` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSkippedEntry` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileSortDirection` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileStateNotice` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileStateNoticeProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileStateNoticeTone` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTypeCountsView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTypeFilter` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTypeIcon` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTypeIconProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileTypePolicy` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileUploaderView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileUploadersQuery` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FileUploadersView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FolderMenuItems` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `FolderMenuItemsProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `MAX_FILE_AREA_TITLE_LENGTH` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `RowClickModifiers` | src/list/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `acceptsFilesOfPolicy` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `clearedFileFilterValuesOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `compactFileKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `compactFolderKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `compareFileNames` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `contextMenuHandlersOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `defaultFileAreaTileToneOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `defaultFileSortDirectionOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `familiesOfTypeFilter` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileAreaMarkOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileAreaUsageMeterOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileDateLabelOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileDateTimeLabelOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileFilterChipsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileKindLabelOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileKindOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileListColumnOrderOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileListOrderOfColumn` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileListStateOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileMenuShortcutText` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileNamePartsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileSelectionRunsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileSelectionSummaryOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileTypeCountsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `fileTypeFilterRequestOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `folderSizeLabel` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `formatFileListPreferences` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `formatFileListSort` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `formatFileTypeFilters` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `isApplePlatform` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `isContextMenuKey` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `isFileEntriesResult` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `isFileListOrder` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `isFileShortcut` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `keyboardMenuAnchorOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `nextFileListSort` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `nextFileSelection` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `parseFileListPreferences` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `parseFileListSort` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `parseFileTypeFilters` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `personShortNameOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `shownEntriesOfSection` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `sortFoldersForList` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `useFileListPreferences` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `visibleFileListColumnsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.12.0..HEAD` (src/files, src/list, src/logic/pure,
theme.css, tokens.json, CHANGELOG, README, the skill) against the skill `ddd-admin-ui-specialist` and README.md.

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (no new skill). The
  description names "./files (Finder-like file manager: area head, compact list, context menus, columns, filters, ZIP,
  file picker, …)"; to stay at 1,022 characters (no `#`) the parenthesis after "control roles" and the trigger "a host
  adopts its website look" were dropped (the body still covers both). New SKILL.md row "a Finder-like file area" with
  the breaking change and a link to the new reference.
- References and READMEs updated:
  - New `references/files-api.md`: breaking changes for hosts, the adapter contract additions, every new block,
    constant, type, hook and pure helper grouped by purpose, props added to existing blocks, the `./list` row-click
    props, the new theme roles.
  - README.md › `./files`: "Finder-like lists" and "Breaking in 0.13.0" bullets pointing to the reference.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here):
  - Doc comments with an application's sample names and a person's name replaced by neutral examples
    (`fileAreaMarkOf`, `personShortNameOf`, the file name comments of `fileNameParts.ts` / `FileNameText.tsx`, the
    locked-title example of `FileAreaSettingsDialog.tsx`); behaviour unchanged (`fileAreaMarkOf` answers `NH` / `TS`
    for the new examples).
  - No symbol of v0.12.0 was renamed or removed; `preferencesId` never shipped in a release (added and renamed within
    this series), so the rename breaks only builds of unreleased commits.
  - Packages building on `./files` (e.g. `@mgamadeus/ddd-clouddrive`) need no knowledge change for the additive
    props; one with an exhaustive switch over `FileFamily` / `FileListOrder` handles the new members (not checked here).
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our files page needs Finder-style multi-select with Shift, a right-click menu and Download as ZIP — what does the
    adapter have to offer?" → `ddd-admin-ui-specialist` (description "./files (Finder-like file manager … context
    menus … ZIP"; row "a Finder-like file area"; R › Adapter contract `downloadEntries`).
  - "After updating the admin UI TypeScript complains our switch over FileFamily is not exhaustive and the sort
    mapping misses 'kind' — what changed?" → `ddd-admin-ui-specialist` (row "a Finder-like file area": breaking in
    0.13.0; R › Breaking changes for hosts).
- Findings and open points (for the maintainer, not fixed here: code and changelog are outside this pass):
  - CHANGELOG `## Unreleased` cites design boards as "board RB DS-…" and "owner 2026-12-03"; many code comments in
    `src/files/` cite "board RB DS-…" too. In a public package these are internal references (an application's
    abbreviation, an internal procedure); worth dropping before the release.
  - Tests carry an application's sample names and people's names (`src/files/fileAreaTree.test.ts`,
    `src/files/fileNameParts.test.ts`); the deny-list check may fail on them. Test data, left unchanged here.
  - The commit footer and CHANGELOG name "CODE and AUDIO families"; `AUDIO` already existed in v0.12.0, only `CODE`
    is new (the knowledge says so).
  - CHANGELOG names `exportActionLabelOf`, which is not exported from `./files` (internal).
