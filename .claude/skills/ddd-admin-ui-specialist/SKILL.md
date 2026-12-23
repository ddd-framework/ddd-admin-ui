---
name: ddd-admin-ui-specialist
description: "Build admin screens with @mgamadeus/ddd-admin-ui and extend it: entries, host setup (AdminUiProvider, theme.css), the shell (adaptive menu, two levels, phone bottom bar, sheet), list pages, form drawers, dialogs, useConfirm, write access, locale::style translations, image crop, design-language roles, markdown (toolbar commands, heading buttons, own URL schemes, inline directives, revealRange), screens ./workers, ./translations, ./issues, ./database, ./crons, ./files (file manager, picker, uploads, imports, exports, navigator, search, tiles, previews), ./search-hit, ./agent-ui, ./design-studio. Use when building a list, form or admin screen, chat search hits, a phone menu button by the agent input, sidebar collapse or ⌘B, an upload hits a taken name, one trash or a navigator for many areas, a FileViewer head in a pane row, HEIC tiles stay blank, a version too large for the scan, agent screen tools, a save drops a background translation, a confirm answers false, lost URL filters, a markdown host dialog."
metadata:
  author: mgamadeus
  version: 0.30.2
---

# ddd-admin-ui specialist

Package docs (read them for setup and the full entry list): `README.md` and `STANDARDS.md` at the root of the
installed package (`node_modules/@mgamadeus/ddd-admin-ui/`). This skill reaches a project through
`npx ddd-admin-ui link-skills`.

## Which block for what

| Need | Use | Entry |
|---|---|---|
| a list page (header, toolbar, table or card grid) | `EntityListPage` + `EntityListToolbar` + `EntityListBody` | page, list |
| a full-height tool page (chat, map, canvas) whose body fills the window | `PageFrame fill` (`EntityListPage` / `FileManager` `fill`); every other page flows in the page scroll (`EntityListPage` passes `EntityListCard pageScroll`) | page, list, files |
| one control look: glass pills on the page ground, flat tint in cards, ink for the selected state, the action fill only for the CTA and the counter | the control roles (`--control-*`, `counter`, `control-selected`, `control-check*`; `tokens.json`), `Button` `secondary` (alias `outline`) / `cta` / `danger` / `danger-solid`, `RadioGroup` + `RadioGroupItem`; `--control-height-sm` / `--control-height` / `--control-height-lg` (S / M / L) and `--control-hairline` (white glass on a white ground); `data-control-surface="flat"` on a host container; `control-*` utilities or `FIELD_SURFACE_CLASS` / `FIELD_MULTILINE_RADIUS_CLASS` / `FIELD_OPEN_CLASS` / `FIELD_SIZE_CLASS` for a host-drawn field | theme.css, components.css, primitives |
| search and filters in the URL | `useUrlListState` with `useNextUrlStateAdapter` | logic, next |
| grid / table switch remembered per list | `useListViewParam` + `EntityListViewToggle` | next, list |
| checkbox column and bulk actions | `useRowSelection` + `EntityListBulkBar` + `runSequentialWithSummary` | logic, list |
| status pill of an enum | `defineStatusMap` + `StatusBadge` (a `context` for an ambiguous word) | logic, list |
| a wide table: column tracks, pinned columns, sortable headers, row numbers | `EntityListColumn` `width` / `minWidth` / `pin` / `align` / `sortKey` + `sort` / `onSortChange` / `showRowIndex` | list |
| the sort in the URL | `formatListSort` / `parseListSort` / `nextListSort` (`key:asc`; `sortStart`, `sortRequired`) | logic |
| one value out of a few (period, scope, view) | `SegmentedControl` (not tabs, not toggle chips) | primitives |
| a picker over a server search, with clear / create | `Combobox` `onSearch` + `useLatestSearch`, `clearable`, `onRequestCreate` | list, logic |
| copy a value next to it | `CopyButton` | list |
| one router link for every block, sticky search parameters | `AdminUiProvider.linkComponent` + `withStickyParams` | provider, logic |
| the application frame: sidebar (groups, badges, locks), icon rail with `[` (or ⌘B / Ctrl+B), mobile menu, top bar slots | `AppShell` with one `NavigationItem[]` tree, `canAccess`, `AdminUiProvider usePathname={useNextPathname}` | shell, logic, next |
| breadcrumbs and the tab title from the same tree | leaf `crumbs` (`'create'`, `':itemId'` + `entity`), `useEntityLabel`, `documentTitle={{ appName }}`; `resolveDocumentTitle` on the server | shell, logic |
| breadcrumbs with scope, query-string tabs, rights per crumb, pages only in the trail | `leadingCrumbs`, `queryCrumbs` + `search`, `canAccessCrumb`, `crumbOnly`, `crumbLink` / `crumbHidden` | shell, logic |
| shell parts without `AppShell`, controlled open groups, loading navigation | `ShellNavDisplayProvider`, `navOpenGroupKeys`, `navigationLoading` | shell |
| restyle the side menu: collapse row (⌘B / Ctrl+B shortcut as key caps, classes, texts), rail tooltips, flyout headings and their rule, group caret | `collapseShortcut={{ key: 'b', mod: true }}`, `sidebarToggleClassName`, `sidebarToggleLabels` (`SidebarToggleLabels`), `railTooltipClassName`, `railFlyoutHeadingClassName`, `railFlyoutHeadingSeparator` (`false`: no rule) + `railFlyoutHeadingSeparatorClassName`, `navGroupCaretClassName` (`groupCaretClassName` on `ShellNavDisplayProvider`); README › Shell and navigation › Side menu override points | shell |
| the phone menu as a bottom sheet (drag handle, scrim, safe-area insets), the host's own trigger (a bottom bar) | `mobileMenuSide="bottom"` (`ShellMobileMenuSide`), `mobileMenuHandleClassName`, `mobileMenuButton` (a node, or `({ open, toggle, triggerProps }) => …`: `ShellMobileMenuButton`, `ShellMenuButtonRenderProps`, `ShellMenuTriggerProps`); README › Shell and navigation › Phone menu as a bottom sheet | shell |
| the adaptive menu shell: desktop from 1025 px (column / rail, remembered, host default), tablet 768–1024 px (rail, its control opens the whole menu over the page), phone up to 767 px; `[` and ⌘B / Ctrl+B; arrow keys; two drawn levels with one filled row; the design-language look | `navLayout="adaptive"` (`ShellNavLayout`, `SHELL_PHONE_QUERY` / `SHELL_TABLET_QUERY` / `SHELL_TABLET_UP_QUERY` / `SHELL_ADAPTIVE_DESKTOP_QUERY`, `useShellMediaQuery`), `defaultSidebarCollapsed`, `collapseShortcut` lists (`ADAPTIVE_SHELL_SHORTCUTS`, `ShellShortcuts`), `navArrowKeys` (`moveShellNavFocus`, `shellNavKeyAction`), `navDepth={2}` (`limitNavigationDepth`, `menuActiveOf`), `look="design-language"` (`ShellLook`, `--page-ground`); README › Shell and navigation › Adaptive layout | shell |
| the phone's bottom bar: "Menu" pill bottom right with a count, the menu sheet one level at a time with a host list (projects), a composer band beside it | `bottomBar`, `bottomBarMenuCount` / `bottomBarMenuCountLabel`, `mobileMenuLevels` + `mobileMenuHostLevels` (`ShellMenuSheetHostLevel`); parts `ShellBottomBar`, `ShellMenuPill`, `ShellMenuSheetLevels`; the composer side: `setBottomBarComposerFocused`, `BOTTOM_BAR_ATTRIBUTE` (`data-ddd-bottom-bar`: `rest` / `composer` / `other`), `BOTTOM_BAR_CSS_VARIABLES` (`--ddd-bottom-bar-menu-width`, `--ddd-content-inset-left`, `--ddd-keyboard-inset`, `--ddd-bottom-bar-lift`, `--ddd-composer-band-height` from the composer: the content keeps that room free), `BOTTOM_BAR_HIDING_BODY_CLASS`; README › Shell and navigation › Bottom bar contract, › Host adoption of the adaptive shell | shell |
| account and language menus fed by the host | `AccountMenu` (entries, `LanguageMenuSub` inside; `triggerVariant="avatar"`, `header`), `LanguageMenu` (`renderOption`) | shell |
| an animated background | `background={<ShaderBackground />}` (separate, lazy) | shell-background |
| a `type="date"` / `datetime-local` value | `toDateInputValue` / `fromDateTimeInputValue` … with `'local'` or `'utc'` | logic |
| see every block in the host theme, light and dark | `Showcase` on a development route | showcase |
| a view that loads its own data (a tree) in the list card | `EntityListBody.renderOwnView` | list |
| an entity detail with tabs | `EntityDetailShell` (+ `SectionHeader`, `DefinitionList`) | page |
| a form page or drawer | `Form` + `FormField` / `FormSection` + `FormActions`, in `FormDrawer` | form |
| the Save / Cancel pill in the page header | `EntityDetailShell formActionsSlot`, or `FormHeader formActionsSlot` / a host `FormActionsSlot` inside one `FormActionsSlotProvider` | page, form, primitives |
| a short form in a dialog (rename, a reason) | `FormDialog` (`form` optional: react-hook-form or plain state) | form |
| drawer state in the URL (`?edit=<id>`, `?create=1`) | `useEntityDrawer` with `useNextDrawerUrlAdapter` | logic, next |
| a text per content locale | `useEntityTranslations` + `FormTranslatableInput` / `FormTranslatableMarkdown` | logic, translations |
| one text per language plus the field's store (`{ de, en }` call sites) | `TranslatableLanguageInput` / `TranslatableLanguageMarkdown` (`onChange({ texts, store, reason })`; `languageTextsOf` / `storeWithLanguageTexts`) | translations, logic |
| the tab from the URL; no `translationInfos` when nothing changed | `useEntityTranslations({ activeLocale, onActiveLocaleChange })`, `buildChangedPayload` | logic |
| tabs only for offered locales; the edited key per field (FORMAL, else INFORMAL) | `useEntityTranslations({ offeredTabsOnly, editedKeyPerField })` | logic |
| Shift-click ranges, a header that sticks to the page over a sideways scroller, a table that fills its card | `useRowSelection({ rangeSelection })`, `EntityListTable` `selectionHitArea`, `stickyHeader="page"`, `fillWidth` | logic, list |
| one seamless scroll edge, sized select / `#` columns, a table on a popover, widths without padding | `EntityListTable` `pinEdge="overlay"`, `selectionColumnWidth` / `indexColumnWidth`, `surface`, `columnWidthBox="content-box"` | list |
| the host's cell padding, header / table classes, no built-in empty block, a table in the page flow | `EntityListTable` `cellPaddingX`, `headerRowClassName` / `headerCellClassName` / `tableClassName`, `showEmptyState={false}`, `scroll={false}` (the natural state on a flowing list page); edge look via `--list-edge-*` | list |
| crumbs, list sort or tracks in a worker, a Node script or a CommonJS test | `./logic/pure` (no React, no ddd-web; `require` works) | logic/pure |
| a media reference | `FormMediaItemField` (+ the host's `MediaItemPickerDialog`) | media |
| a confirmation from screen code | `useConfirm()` → `confirm(options)` (the provider draws it; `requirePhrase` for a typed name) | logic |
| a confirmation inside a block with its own dialog | `useConfirmDialog` (returns `{ confirm, dialog }`) | form |
| write controls off for a read-only user | `WriteAccessProvider value={{ allowed, reason }}`, `useWriteAccess()`, `ignoreWriteAccess` on reading controls | logic |
| a toast (its action clickable also over an open dialog or drawer) | `notify.success / info / error / loading / submitError`; the `Toaster` of `./notify-sonner`, a host toaster marks its region `data-toast-region` (`DialogContent` / `SheetContent` stay open on a press there) | logic, notify-sonner |
| a date filter with presets (today, last 7 / 30 days, custom) | `FilterDateRange presets` (+ `onRangeChange`) | list |
| columns without boilerplate (id, text, number, money, date, status, actions) | `idColumn`, `textColumn`, `moneyColumn` (currency required), `actionsColumn` (`width: 'content'`, pinned end; one width in header and cells, also under `stickyHeader="page"`) | list |
| card grid with narrower or wider cards; scope pickers in the toolbar on a phone | `EntityListGrid` / `EntityListBody` `minCardWidth` (px or CSS length, default 320 px); `EntityListToolbar trailing` wraps and shrinks below `sm` (give a picker `min-w-0 truncate`) | list |
| bulk action with sub-choices, a counted confirmation, a hint | `EntityListBulkAction` `choices` / `onChoose`, `confirm`, `hint`; `moreOnServer` | list |
| a bulk run that skips rows on purpose | `skipSequential(reason)` + `runSequentialWithSummary` (`skipReasons`), `bulkSummaryText` | logic |
| filter toggle / count / clear outside the toolbar | `FilterToggleButton`, `FilterCountBadge`, `ClearFiltersButton` | list |
| table only from `lg` (many columns) or at every width | `EntityListBody tableBreakpoint` + the same on `EntityListViewToggle` | list |
| a master-detail drawer beside the page | `FormDrawer modal={false}` (`nonModalFrom`) | form |
| a drawer's focus on open / close, a long drawer or dialog title, a footer without a save | `FormDrawer` `initialFocus` / `returnFocus` (ref or selector, `DrawerFocusTarget`), `onOpenAutoFocus` / `onCloseAutoFocus`, `titleClassName` (also `FormDialog`); `FormActions showChangeStatus` | form |
| one tab per language, length limits on translatable texts | `useEntityTranslations({ tabModel: 'language' })`, `maxLength` / `AdminUiProvider textLimits`, `focusFirstOverLimitTranslation` | logic, translations |
| a markdown field or sanitised markdown text | `renderMarkdownEditor` / `MarkdownEditor`, `MarkdownPreview` (peers `@uiw/react-md-editor`, `rehype-sanitize`; loaded after hydration) | markdown |
| the host's own markdown notation: toolbar buttons that open its dialogs, its address schemes in the preview, inline directives, "go to the spot" | `MarkdownEditor` `toolbarCommands`, `resolveUrl`, `directives` + `remarkDirective` (the host's import of `remark-directive`), `ref` → `MarkdownEditorHandle.revealRange()`; README "Markdown: the host's extensions" | markdown |
| leave the editor's own commands out (image, link, quote, the mode switch, …) | `MarkdownEditor hiddenCommands` / `renderMarkdownEditor({ hiddenCommands })` (`MarkdownToolbarCommandName`, `MARKDOWN_TOOLBAR_COMMAND_NAMES`, `withoutHiddenMarkdownCommands()`) | markdown |
| which heading buttons the markdown toolbar offers; an unresolved picture (also without alt text), outside links, focus after a command's dialog or its cancel, translated toolbar tooltips, list bullets in the preview, table and code colours of preview and editor (theme roles in light and dark, lines in `field-edge`, editor shows the field's fill; change through theme tokens, README "Markdown: the host's extensions" › Colours) | `MarkdownEditor headingLevels` (`DEFAULT_MARKDOWN_HEADING_LEVELS`); built in: `rehypePicturesWithoutSource` (`describePictureWithoutSource()`), `rehypeOtherOriginLinks`, focus kept in the text (`decideMarkdownFocusAfterCommand()`), toolbar texts in context `markdown-toolbar` (`MARKDOWN_TOOLBAR_SHORTCUTS`); README "Markdown: the host's extensions" | markdown |
| key figures with a change, a sparkline slot, footnotes | `MetricGrid` + `MetricTile` + `DeltaText` (`preference`, `format`), `NoteList` | data |
| tinted key figures, a start-page stage, an eyebrow over every title, start-aligned detail heads | `MetricTile tone` (`MetricTileTone`: `plain` default, `brand` / `highlight` / `warm`); `PageHeader variant="hero"` (`tone`: `PageHeaderTone` `none` default / `brand` / `highlight` / `warm`, `decoration`, `footer`; actions under the description); `Eyebrow` (`mark`, default on); `eyebrow` on `PageHeader`, `DetailHeader`, `EntityListPage`, `PageFrame`, `FormHeader`, `EntityDetailShell` (`null` hides it); `DetailHeader align="start"`; host default `<PageHeaderLookProvider value={{ eyebrow, detailAlign }}>` (`PageHeaderLook`; nested providers merge), read with `usePageHeaderLook()` | data, page, primitives |
| the website language on a host (pill nav with mark, hairline cards, pill buttons, display titles) | set the optional roles `nav-active*`, `surface-*`, `--surface-edge`, `--button-radius`, `--font-display` (`tokens.json`); STANDARDS § 10 › Design-language roles | theme.css, tokens.json |
| button roles, a running action, brand vs status badges, an empty page, numbered chapters of a long form | `Button` `primary` / `ink` / `link-underline` / `destructive-outline` / `destructive-solid` (`destructive` stays solid), `loading` (spinner, disabled, `aria-busy`); `Badge` `brand` / `neutral` (never a state: status stays `StatusBadge`); `EmptyState` (`icon`, `title`, `description`, `action`, `tone: 'error'`); `FormJumpBar variant="chapters"` (default `pill`) | primitives, list, form |
| a crashed or loading route (`error.tsx`, `loading.tsx`) | `RouteError` (`onRetry`, `onReport`), `RouteLoading` | page |
| crop or normalise a picked image | `ImageCropDialog` (`aspectOptions`, `allowSkip`, `output`) + `normalizeImage` | media, logic |
| a colour value | `ColorValueField` with an explicit `format` (`hex` / `hex-alpha`) | form |
| the workers monitoring (overview, transport, runs, processes, restart) | `createWorkersApi({ baseApi, apiPrefix })` + `WorkersOverviewScreen` / `WorkerTransportScreen` (`headerActions`, `renderSection`, `linkComponent`) | workers |
| one section of a package screen as host code | `renderSection(id, section)` (keep / `null` / own node); the exported parts (`WorkerTransportFacts`, `WORKER_TRANSPORT_TABS`) | workers |
| charts of one window with a shared hover, round axis ticks | `WorkerChartSyncGroup` + `WorkerTimeChart ticks={countTicks \| durationTicks}` | workers |
| a list row that opens by keyboard (no own button) | `EntityListBody` / `EntityListTable` `rowKeyboardActivation` with `rowAction` | list |
| app translations, languages, locales, import from configuration | `createTranslationsApi({ baseApi, apiPrefix, bulkDelete? })` + `AppTranslationsScreen` (slots: `headerActions`, `moreActions`, `toolbarTrailing`, `columns`, `extraFilters`, `renderCard`, `useListQuery`) / `LanguagesScreen` / `LocalesScreen` / `ConfigImportCard` | translations |
| a host hook on the same cache entry as a package screen | `buildAppTranslationKeysListArgs`, `CONTENT_LOCALES_ARG` / `useActiveLocales`, the exported tags | translations |
| an Add button in a list's empty state | `EntityListBody emptyAction` | list |
| delta saves of a translatable form, rebase on a newer copy | `useEntityTranslations({ translationSaveMode: 'delta' })` → `buildSavePayload`, `omitScalars`, `rebase`, `getBaseline`; pure: `buildDeltaTranslationInfos`, `rebaseTranslations` | logic |
| a translation that runs on the server: progress rows, no cancel, Dismiss, "Save and translate", per-locale markers | `BackgroundTranslationControls rows={translationProgressRowsOf(parts)}` (`onDismiss`, `isDirty`, `localeMarkers`, `failureReasonLabels`) | translations, logic |
| AI translation of an entity form, content locales from the active locales | `useEntityTranslator(api)` (several drafts per request: `useEntitiesTranslator`) + `useTranslationRunner`, `useContentLocales(api)` | translations, logic |
| an import from configuration of a host kind (countries) | `ConfigImportCard kind="countries" operation={…} texts={…}` | translations |
| the error groups of the issues registry (environments, status tabs, trend, occurrences, resolve / ignore / reopen) | `createIssuesApi({ baseApi, apiPrefix })` + `IssuesScreen` (`urlStateAdapter`, `drawerUrlAdapter`) | issues |
| one error occurrence (frames with code, causes, request, job, client) in a host's own view | `IssueEventDetails` (+ `IssueFrameList`, `IssueCauses`) | issues |
| the schema diff (apply per table or in bulk, blocked tables, the signature gate, generated SQL and model code) | `createDatabaseApi({ baseApi, apiPrefix })` + `SchemaDiffScreen` (`GeneratedCodePanel` alone for the previews) | database |
| scheduled commands: list with health, run now, on / off, runs and output, timeline, create / edit with schedule preview | `createCronsApi({ baseApi, apiPrefix })` + `CronsScreen` (`urlStateAdapter`, `drawerUrlAdapter`) | crons |
| crons worst first, polling, times in the viewer's zone; issues with a custom range or load-more; a reworded schema-write refusal | `CronsScreen` `sort="severity"`, `*PollingIntervalMs`, `timeZone="viewer"`; `IssuesScreen` `customTrendRange`, `pagination="load-more"`; `SchemaDiffScreen` `isSchemaWritesRefusal` | crons, issues, database |
| workers screens with host sections that follow the window, more than 500 runs; translations filtered by language, host slots and sort columns; host cache tags | `renderSection(id, section, state)`, `listMaxTop`; `AppTranslationsScreen` `languageFilter`, `transformListArgs`, `rowActions`, `cardFooter`, `renderCard` `parts`; `createWorkersApi` / `createTranslationsApi` `tags` | workers, translations |
| keys in any of several languages, a sort select on the cards, the host's cost estimate in the generation confirmation (a React node: a host `confirm` service must render nodes); tags per operation; crons polling by state, severity tie-break or host order; environment labels by pattern | `AppTranslationsScreen` `languageFilter="multiple"`, `cardSort`, `renderGenerationEstimate` + `loadGenerationPreview`; `tags: { provides: { byOperation } }` or `(operation, kind) => tags`; `CronsScreen` `detailsPollingIntervalMs={cron => …}`, `severityCompare`; `IssuesScreen` `environmentLabels={code => …}` | translations, logic, crons, issues |
| list filters that follow Back / Forward, a list that never restores or saves only its own keys | `useUrlListState` (re-syncs on outside URL changes); `useNextUrlStateAdapter({ restore: false, savedKeys })` | logic, next |
| a text-only host confirm service plus typed-phrase confirmations | `AdminUiProvider confirmWithPhrase="package"` (or a function); `ConfirmDialogView` | provider, form |
| status text legible on a host whose status colours are fills | set `--success-text`, `--warning-text`, `--destructive-text`, `--info-text` (light and dark); badges keep `StatusBadge` | theme.css, tokens.json |
| a maintenance action (run, pending, last outcome) | `MaintenanceActionCard` | page |
| a file area: folder tree, grid / table, upload tray, drawer with preview, versions, activity, trash, links, moves between areas; a picture's AI description in the drawer; Download waits with a spinner; the preview box waits with a spinner and opens by itself (also while a rendition converts or the first answer is slow) | `FileManager` + a `FileManagerAdapter` (`capabilities`: `trash`, `versions`, `activity`, `links`, `moveAcrossAreas`, `filters`, `workingCopy`); slots `renderAreaSettings`, `renderAreaMaintenance`, `renderAreaPicker`, `formatEventType`; `FileDetailView.aiDescription` (`FileAiDescriptionView`, `fileAiDescriptionOf`), `FileDownloadOptions.onWaiting` (`FileDownloadWaitingNotice`; the preview box waits with `FilePreviewWaiting`) — [references/files-api.md](references/files-api.md) | files |
| pick released files of any area in a panel or dialog (single / multiple, accept rule, host confirm label) | `FilePicker`, `FilePickerDialog` (`selection`, `accept`, `acceptHint`, `confirmLabel`, `onConfirm(files, areaKey)`, `isConfirming`, `error`); `isFilePickable` (released only), `acceptsImageFiles` (raster family, no SVG) | files |
| other stores as sources in the media picker | `MediaItemPickerDialog` `sources` (`MediaPickerSource`: `key`, `label`, `content`), `activeSource`, `onActiveSourceChange`; `MEDIA_LIBRARY_SOURCE_KEY`; `./media` imports nothing of `./files` (the host renders a `FilePicker` as content) | media |
| "Insert" into a folder from another source, an export action per target | adapter capabilities `imports.sources[]` (`FileImportSource`: `key`, `label`, `icon`, `renderDialog`) and `exports.targets[]` (`FileExportTarget`: `accepts(file)`, `renderDialog`; row / card `FileExportMenu`, bulk action); or from context `FileTransfersProvider` (`withFileTransfers`; the adapter's own win); features `imports`, `exports` | files |
| many areas: a navigator from `md` (filter, sections, collapsed groups, connection nodes with state), an overview while no area is open, a head or a lock above the open area, the navigator's foot above a host's foot bar | `FileManager` `navigator` (`FileAreaNavigatorOptions`), styling hook `data-files-navigator`, `--files-navigator-bottom-inset`, `renderOverview`, `renderAreaHeader`, `renderAreaLock`; `FileAreaRefView` `sectionKey`, `groupKey`, `pinned`, `FileAreaGroupView.areaKey` / `accessIconKind` (a group with its own area), `iconKind`, `detail`, `status`; pure `buildFileAreaTree`, `visibleAreasOfTree` — [references/file-areas-navigator-search-origin.md](references/file-areas-navigator-search-origin.md) | files |
| a Finder-like file area: area head, toolbar with type / date / uploader filters and counts, compact list, sortable columns and a column chooser, Finder selection with a floating bar, context menus with shortcuts, ZIP downloads, "Copy to …" other areas, bulk writes naming skipped entries, why a list failed, remembered view / sort / columns | `FileManager` `areaHead` (`FileAreaHeader`), `areaMenuActions`, `preferencesStorageKey` (`useFileListPreferences`); adapter `downloadEntries`, `copyEntries`, `moveEntries`, `trashEntries` (`FileEntriesResult`), `FileListState.failure` (`FileListFailure`), `filters.useTypeCounts` / `useUploaders` / `subtree`; blocks `FileListToolbar`, `FileCompactList`, `FileSelectionBar`, `FileMenuAtPoint`; **breaking in 0.13.0**: `FileFamily` `CODE` and the new `FileListOrder` keys in exhaustive switches — [references/files-api.md](references/files-api.md) (every block, type, constant and pure helper by purpose) | files |
| files pasted with Cmd/Ctrl+V, a dropped folder with its subfolders, "Upload folder"; one reader for a host's own drop or paste target (chat input, own screen) | `FileManager` (no adapter change: folders through `createFolder`); pure `readTransferredFiles`, `readPickedFiles`, `isPasteOfFiles`, `transferCarriesFiles`, `intakeFolderPaths`, `intakeFilesByFolder`, `FILE_INTAKE_MAX_FILES` — [references/files-api.md](references/files-api.md) | files |
| the file search: one field over names, content and meaning, the place as tabs with counts (folder → area → all areas → drives, Tab widens), one list best first with reason marks and yellow / turquoise marks, weaker hits folded, picture grid, preview column, filters with counts, did you mean, recognised chips, start panel, keys | `FileManager` `search` (`FileSearchOptions`: `useFileSearch`, `connectedDrives`, `onAsk` / `assistantName`, `onOpenAt`, `storageKey`, `showErrorDetails`, `filters`: source (own drive / connected drives), spaces, uploaded by, created, origin — `FileSearchFilterOptions`, pure `fileSearchSourcePlanOf` says which requests to send, `unappliedFilters` names what a drive could not apply; `FileSearchPlaceResult.sets` = one result set per connected drive, set chips, paging inside the chosen set, no merged list), `FileSearch`; preview column: a description match in full with More / Less (`matchedPart` `DESCRIPTION`, `isFileSearchDescriptionMatch`), picture / name / place as buttons, sticky from `lg` above a host's bottom bar (`--file-search-preview-top`, `--file-search-preview-bottom-inset`); a filter alone searches ("Newest first", no reason marks; **breaking in 0.22.0:** `fileSearchReasonOf()` may be `null`, read `?.kind`); host answer `FileSearchState` / `FileSearchPlaceResult` / `FileSearchHitView`; pure `fileSearchRequestOf`, `fileSearchPlacesOf`, `stableFileSearchOrderOf` — [references/file-areas-navigator-search-origin.md](references/file-areas-navigator-search-origin.md) | files |
| one hit of a file search outside the file manager (a chat widget, a canvas): row, picture tile, marked text, reason mark, place path | `FileSearchHitRow`, `FileSearchHitTile` (`FileSearchHitData`, `FileSearchHitLabels`), `FileSearchMarkedText`, `FileSearchMiddleTruncatedText`, `FileSearchReasonMark`, `FileSearchPlacePath`; pure `fileSearchReasonOf` (`FileSearchReason`, null without a match), `fileSearchTextSegmentsOf`, `fileSearchMiddleTruncatedSegmentsOf` — same reference | search-hit |
| one search over every area ("Search in all places", one group per area, load more per area, what an area could not do) | `FileManager` `areaSearch` (`FileAreaSearchOptions`: `scopes`, `useAreaSearch`, `contentSearch`), `FileAreaSearchResults`; pure `reduceFileAreaSearch`, `summarizeFileAreaSearch`, `fileAreaSearchRequestOf` — same reference | files |
| where a copy came from, the reader's access, the agent's path of a file; a file without a size; the viewer head in a host's title row | `FileView.originLabel`, `origin` (`FileOriginView`), `accessLabel`, `accessNote`, `agentPath`, `safeHttpsLinkOf`; `FileView.hasNoSize` + `fileSizeLabelOf` ("—", never "0 B"); `FileViewer` `headerContainer` — same reference | files |
| file manager state in the URL (folder path, file, tab), Back / Forward through folders, sticky breadcrumbs with sibling menus, the path bar (Ctrl/Cmd+L, `drive/<id>`, completion), Copy path / Copy link | `FileManager` `urlKeys` (`renameUrlStateKeys`), `pushKeys` of `useUrlListState` (adapter `push`), capability `location.resolveLocation`, `buildLink`, `readOnlyNotice` | files, logic |
| accesses of a file (viewed, downloaded) and a partner audience without staff-only controls | capability `activity.useAccessEvents`, `audience: 'partner'` (the drive: `@mgamadeus/ddd-clouddrive`, `audience: 'shared'`) | files |
| the agent's view of the admin (`Agent.UI` of `@mgamadeus/ddd-agents`): screen targets from the shell's navigation, navigation refused by unsaved changes or an open dialog, the DOM reader's options, the UI state (route, tab, view, unsaved / invalid fields, open dialog) | `useAdminUiAgentScreen({ navigation, canAccess, navigate, filtersByTargetKey })` → `targets`, `navigator`, `isVisible`, `readerOptions`, `uiStateSource`, `highlighterOptions` (marks scrolled beside the agent window marked `data-agent-panel`; `onHighlight` to shrink or move it); pure `buildScreenTargets`, `buildAgentUIState` | agent-ui |
| the agents' workspaces (sandboxes) | the npm package `@mgamadeus/ddd-agent-sandbox` (`./screen`); the entry `./sandbox` is gone since 0.7.0 | — |
| server-made pictures in tiles and the preview (also HEIC, SVG, Office first pages); a text file's tile shows its first lines; tile pictures appear cropped or tiles turn into flat strips (whole pictures in a 4:3 box by default, a grid by minimum tile width; `tileImageFit` `cover` restores the cut look); a tile loads a picture larger than it needs (srcset); tiles and search hits stay icons when the host answers 503 / 429 (retry 1 s, 2 s, 5 s, 10 s; at most `imageLoadConcurrency` loads at once, default `DEFAULT_IMAGE_LOAD_CONCURRENCY`); a newest version locked above the malware check's size limit | `FileView.tileUrl` / `previewUrl` (`fileTileUrlOf`, `fileThumbnailUrlOf`, `filePreviewDirectUrlOf`; several sizes of a tile picture as `srcset`: `FileView.tileSources` / `FileTileSource`, `fileTileSrcSetOf`, `fileTileSizesOf`; the fit: `FileManager` / `FileCard` / `FileSearch` `tileImageFit` (`FileTileImageFit`, `DEFAULT_FILE_TILE_IMAGE_FIT`, `fileTileImageClassOf`), `FileSearchHitTile` `imageFit` (`FileSearchHitImageFit`, `FileSearchHitTileProps`); the grid `FILE_TILE_GRID_CLASS` (minimum tile `--file-tile-min-width`, default `FILE_TILE_MIN_WIDTH_PX` 200, `FILE_TILE_MIN_WIDTH_VARIABLE`), the box `FILE_TILE_MEDIA_ASPECT_CLASS`; a thumbnail never makes a type inline, `filePreviewKind`); first lines of a text file: `FileView.previewExcerpt`, `fileTileExcerptOf`; `FileView.newestVersionReasonCode` `FILE_SCAN_LIMIT_REASON_CODE` + `newestVersionScanLimitBytes` → state `tooLargeForCheck` (`newestVersionStateOf`, `newestVersionDetailPartsOf`) — [references/files-api.md](references/files-api.md) | files |
| an upload with progress through the host's session | `uploadWithProgress(transport, request, callbacks)`, `useFileUploadQueue` + `UploadTray` | files |
| the drive of mgamadeus/ddd-clouddrive (spaces by group, versions, history, trash, malware status) | the npm package `@mgamadeus/ddd-clouddrive`: `createCloudDriveApi` (`.`) + `CloudDriveScreen` (`./screen`) on `./files`; the entry `./clouddrive` is gone since 0.6.0 | — |
| an agent or test reading the screen: row keys, list state, unsaved forms, may it navigate | `data-row-key` on rows and cards, `onListStateChange` + `activeFilters`; `useUnsavedChangesGuard(…, { form, label })` + `getDirtyForms()`; `useNavigationGuard().canNavigate()` | list, logic |
| mark regions for an agent: anchor, secret value, chrome | `data-agent-anchor` (host), `data-agent-secret` (`Input type="password"` sets it), `data-agent-skip` (package chrome sets it) | README › Screen state for agents |
| let an agent act on the screen (`actOnScreen`): sort, open a row, switch a tab, set URL filters, press a declared button | the blocks declare themselves (`data-agent-action` on sort buttons, rows / cards with a `rowAction`, `EntityTabs`, filter toggle, clear filters); host buttons `agentPressProps(key, 'view' \| 'write')` (write is refused); `useAdminUiAgentScreen().actorOptions` → `DomScreenActor`, navigator `applyFilters` | agent-ui, logic/pure; README › Declared actions |

## Rules that fail silently

- **Extra views of cards stand on the ground.** A `renderExtraView` view inside the white table card looks boxed in;
  pass `extraViewOnGround` (cards and widgets on the page background, like the card grid).
- **Page scroll by default.** `PageFrame`, `EntityListPage` and `FileManager` flow in the window's scroll; `fill`
  makes the frame exactly `100dvh - --nav-h` from `md` with the body scrolling inside — only for tools. Hosts address
  full-height frames by `[data-page-frame][data-page-fill]`. A table with tracks on a flowing list page sticks its
  header below the chrome (`stickyHeader` defaults to `page` there); an ancestor with `overflow: hidden/auto` between
  the table and the window breaks that.
- **Controls take their look from the container.** On the page ground they read `--control-glass` and the shadows; in
  `.surface`, dialogs, sheets, popovers, menus and `.glass-bar` they lie flat (`--control-bg`, no shadow). A host
  container that is a card but not `.surface` sets `data-control-surface="flat"`, else its controls cast a shadow
  inside a shadowed box. Unset roles keep the look before 0.12 for fields, buttons, the search and bar menus; chips, quick-filter pills, the
  selected state, the counter, `Tag` and the check controls changed for every host in 0.12.
- **Provider above every page.** `AdminUiProvider` renders the tooltip provider, the portal container and registers
  the notification adapter. Without it a date cell throws ("`Tooltip` must be used within `TooltipProvider`") and
  `notify` does nothing (one warning outside production).
- **CSS and tokens.** `theme.css` and `components.css` after `@import 'tailwindcss'`; every property of `tokens.json`
  on `:root` (themed ones also under `.dark`). Run `ddd-admin-ui-check-tokens <built css>` after a theme change: a
  missing colour role means a utility without a rule, so the element is simply transparent.
- **Status text roles.** `text-success` … read `--<status>-text` and the badge tints `--<status>-soft` through
  `theme.css`; unset they are the status colour (and its 15 % tint). The contrast check has no package exceptions: a
  host whose status colours are fills sets the text roles. A host with its own Tailwind binding must bind them itself:
  `--text-color-<status>` and `--color-<status>-soft` (the status badges read that binding, never the bare property;
  with channel values `hsl(var(--success-soft))`). `ddd-admin-ui-check-tokens` names a declared role nothing reads and
  a channel value read as a whole colour.
- **Schema writes disabled.** A 403 on a schema-diff apply means `APP_SCHEMA_WRITES_DISABLED` on that process, not
  missing rights; `SchemaDiffScreen` shows it and turns read-only. Crons' Run now only queues (the next runner tick
  runs it); a 409 is shown as the server's message.
- **One Radix copy.** `radix-ui` is a peer; single `@radix-ui/*` packages of the host match the versions `radix-ui`
  pins. Two copies of one Radix package keep separate focus traps and outside-click layers (an overlay closes the wrong
  one, focus jumps). Run `ddd-admin-ui-check-radix` in the host after dependency changes.
- **Layers.** Overlays stack with `z-(--layer-overlay)` and `z-(--layer-popover)` (both 50 by default; a later portal
  paints on top), sticky bars with `--layer-sticky` (20), sticky headers with `--layer-raised` (10). A host raises them
  on `:root`; `PortalContainerProvider` / the provider's `portalContainer` moves every portal.
- **Import boundary.** Blocks import only the entries the matrix in `README.md` allows, never app code. Only `./next`
  imports `next/*`, only `./notify-sonner` imports `sonner`; `./logic` pure files run without React.
- **Agent.UI adapters.** `./agent-ui` never imports `@mgamadeus/ddd-agents` (`contract.ts` is a structural copy of
  its `./ui` 0.3.x contracts). Pass the shell's own `navigation` and `canAccess`, so the agent's targets are the
  viewer's menu; the agent window itself carries `data-agent-skip`, and when it is a package `Sheet` / `Dialog` it sets
  `overlayKind={null}` on its content (or its kind goes into `ignoreOverlayKinds`), else every navigation answers
  `DIALOG_OPEN`. Field references are `f.<field name>`, the
  reader's; a field the agent should find has a `name`.
- **Design studio.** Pass `designStudioComponents` from `./design-studio` as the studio provider's `components`; replace
  single slots by spreading it. The entry never imports the studio (`DesignStudioComponentsContract` is a structural
  copy); a new studio slot means updating `contract.ts`, the map and the render test together.
- **Translation keys.** Keys are full `locale::style` (`de::FORMAL`, `de::INFORMAL`). Never collapse them to the
  language: the payload of `useEntityTranslations` sends every loaded key back; a cleared text removes its key.
- **Translation saves use delta mode.** `useEntityTranslations({ translationSaveMode: 'delta' })`, then
  `buildSavePayload(texts)` (only the changed keys, a cleared one as `null`, `replaceExistingTranslations: false`),
  `omitScalars(body, keepRequired)` and `rebase(newerEntity, texts)` on every newer copy (save answer, reload after a
  background run). Why: a replace save sends the store as loaded and the server replaces the column, so a text stored
  while the form was open (a background translation, another editor) is deleted by the next save; in merge mode a key
  not sent stays. Never send the plain value of a nullable translatable field next to merge mode (a NULL clears the
  column on MariaDB, not on PostgreSQL). The default stays `'replace'` (forms built before 0.3.12 send plain values);
  a create form has no baseline and sends every non-blank key, which is right for a new record.
- **URL state.** Build requests from `list.debounced`, never `list.values`. All writes (filters, view, drawer) go
  through the one URL writer, so writes in the same tick merge; never `router.replace` the search parameters by hand.
  The writer keeps the page's hash (`#section`) on the shallow and the router path. Screens reading search parameters render inside `<Suspense>`.
- **Wide tables.** Tracks are opt-in per table: one `width` gives every column a track (default `1fr`, minimum 120
  px); the table then scrolls sideways inside its card instead of squeezing. `pin: 'end'` always holds; `pin: 'start'`
  only while the table overflows by 120 px or more and the pinned columns stay under a third of the visible width. The
  table never sorts rows: map `sortKey` to the request. Sizes are measured after hydration only.
- **SegmentedControl** is a radio group: exactly one value, one tab stop, arrows select (`activation="manual"`: Space /
  Enter). Tooltips (`iconOnly`, `disabledReason`) need `AdminUiProvider`. Corner and slide come from
  `--segmented-control-radius` / `--segmented-control-duration`.
- **Combobox server search**: pass `onSearch` and `isSearching` (from `useLatestSearch`, which drops answers to older
  terms); the block debounces and never shows the previous term's options. A picked value outside the results needs
  `selectedOption`.
- **Links**: set `linkComponent` once on `AdminUiProvider`; without it blocks render plain `<a>` (full page loads).
- **One navigation tree.** Sidebar, mobile menu, breadcrumbs and tab title all read `AppShell.navigation`; a page below
  an entry is described in that entry's `crumbs`, never in a second list. Without `usePathname` on the provider the
  shell knows the path only after hydration (no current entry, no crumbs in the server HTML). `canAccess` hides
  sidebar items only — crumbs of a hidden page stay as text. `useEntityLabel` and `canAccess` must be stable (a
  module-level hook, a memoised predicate). The collapsed rail applies right after hydration, never on the server.
  A `collapseShortcut` combination (`{ key: 'b', mod: true }`: `mod` is ⌘ on Apple systems, Ctrl elsewhere) renders
  Ctrl on the server and switches to ⌘ after hydration (`useApplePlatform`); like the single key it never fires while
  typing or in an open dialog or menu (`createShellShortcutHandler`, `matchesShellShortcut` for a host's own keys).
  `mobileMenuButton` renders at the frame's root, never inside the top bar (its backdrop blur would trap a fixed bottom
  bar); a function form must spread `triggerProps` on its button, or the focus does not return to it after the menu
  closes (Safari does not focus a clicked button). With `bottomBar` it takes the pill's place inside the bar instead.
  `navLayout="adaptive"` renders the desktop on the server: a tablet switches to the rail right after hydration. The
  bottom bar contract on `<body>` is public and shared with `@mgamadeus/ddd-agents`' composer band: never rename its
  names; a composer reports every focus change through the event `ddd-bottom-bar-composer-focus` on `document`
  (`setBottomBarComposerFocused` sends it; `@mgamadeus/ddd-agents`' composer sends it itself and then writes only
  `composer` ↔ `rest`, never over `other`), and sits at `calc(var(--layer-chrome, 30) + 1)`, one layer over the bar.
  `ShaderBackground` needs the page background on `<html>` (a body background covers it); it draws two blobs
  (`--shell-background-blob-1` / `-2`) and a third and a fourth only while `--shell-background-blob-3` / `-4` are set
  (`blob3Opacity`, `blob4Opacity`); a host's no-WebGL picture reads the same variables.
- **⌘S / Ctrl+S** (`FormActions`, `FormDialog`) listens on `document`: in a dialog or drawer it answers anywhere inside
  the innermost one holding the focus; on a page with focus in the form, on its actions (also portalled) or nowhere.
  It prevents the default whenever it is in scope (also with a disabled primary, then nothing submits); an event
  already prevented is left alone, so of two forms only the first answers. It submits with `requestSubmit` through the
  actions' own submit button, so a form needs a `type="submit"` button it owns.
- **FormActions placement**: inside a dialog that is not a `FormDrawer` the plain row comes by itself; `auto` moves the
  pill into the slot closest above the form when the page mounts one (else as before); `row` never moves. In a drawer
  footer the buttons sit at the end with or without a change status; the status ("No changes") shows only with a known
  change state (RHF form or `isDirty`) next to a `primary`, `showChangeStatus` overrides. Never `isDirty={false}` as an
  alignment trick.
- **Confirmations** ask through `useConfirm()`: no dialog to render; without `AdminUiProvider` every call answers
  `false` (one warning outside production). A host service goes into the provider's `confirm`; a text-only service
  drops a node description (a generation estimate) unless `confirmWithRichDescription="package"` routes those to the
  package dialog (`confirmWithPhrase` the same for typed phrases).
- **Write access is a presentation aid.** `WriteAccessProvider` disables `FormSubmitButton`, `FormDialog`'s submit, the
  bulk bar's actions and `AddEntityButton` as a button (never a link); a nested provider only narrows (it may add the
  reason an outer denial lacks). Handlers keep their guard and the server its check.
- **Showcase** needs no optional peer: pass `loadNotifySonner={() => import('@mgamadeus/ddd-admin-ui/notify-sonner')}`
  only when sonner is installed. A new block gets a showcase sample and a `SHOWCASE_COVERAGE` entry, or the checks fail.
- **Text contexts are literals.** `m('Failed', { context: 'import-status' })`: extractors (the package manifest and
  host exports) read the text and the context as string literals; a context only on the status map or in a variable is
  not exported. Put the same context on the definition or the map so `StatusBadge` translates with it.
- **Translatable limits never cut**: `maxLength` counts code points, marks the tab and the field, keeps the text; the
  submit refuses with `overLimitKeys` and shows the text with `focusFirstOverLimitTranslation(form)`. Tab model
  `language` still sends every loaded `locale::style` key back.
- **`./markdown` loads its peers after hydration**: the server draws a skeleton; never import the editor library from
  another entry, and never render user markdown with `dangerouslySetInnerHTML` (use `MarkdownPreview`).
- **Contrast**: run `ddd-admin-ui-check-contrast <built css> [--exceptions host.json]` in CI and after a palette
  change; declared pairs below AA fail in both themes unless the package's or the host's exception list names them
  (`{ foreground, background, theme?, reason }`).
- **SegmentedControl options of a host look**: `heightOf="option"` with a track padding class, `coarsePointer="grow"`,
  `badgeStyle="unstyled"`, `translate={false}`, timings as `--segmented-control-*` variables on `style`; the indicator
  follows the option box.
- **Layers**: the package's dialogs open at `--layer-overlay` (50); a host with a higher overlay scale raises it.
- **Navigation guard.** `canNavigate()` refuses while a form reports unsaved changes (`useUnsavedChangesGuard`,
  `FormDialog isDirty`), then while a package `DialogContent` / `SheetContent` / `FormDrawer` is mounted (the mobile
  menu is not counted). A form only appears in `getDirtyForms()` with its fields when it passes `{ form }` (or
  `dirtyFieldNames`) to the guard; without options it is listed with a generated id and no fields. Overlays a host
  draws with another library are invisible to it.
- **Agent attributes.** `data-agent-skip` marks chrome, not disabled controls; `data-agent-secret` is on password
  inputs only: a host field holding a key or token sets it itself. `data-row-key` is set on the element a card
  renderer returns; a card component that drops `data-*` props sets `data-row-key={rowKey}` itself.
- **File manager trash over every area.** `capabilities.trash.useTrashOverview(query)` (a hook, called once per render like
  `useTrash`: keep its identity) with `restoreTrashEntries` makes the Trash one list over all areas
  (`FileTrashOverview`); `trashVersion` + `FileVersionView.canTrash` add "Delete version"; `checkUploadNames` makes the
  upload ask on a taken name; `countFolderContents` (`FolderContentCount`) gives the folder delete dialog its numbers
  (else the tree's counts; an unknown count names no number). Details: references/files-api.md.
- **File manager adapter identity.** `FileManager` calls the adapter's read hooks (and the capabilities' `useTrash`,
  `useLinkTargets`, `useMoveTargetAreas`, the `areaSearch` hook `useAreaSearch`) once per render: the adapter, its
  `capabilities` (`imports` and `exports` too) and `areaSearch` keep their identity (module scope or `useMemo`);
  `withFileTransfers` keeps the capabilities' identity when nothing is added. Adapters of different kinds (other hooks)
  under one mounted manager set `FileManagerAdapter.kind`: the manager keys its body by it, so a switch of kind mounts a
  fresh body, a switch within a kind keeps it (absent: one kind `'default'`). A control appears only when its capability and the actions it needs are both there
  (`resolveFileManagerFeatures`). Previews never render HTML or the uploaded bytes of an SVG (an SVG shows only as an `<img>` of the server's sanitised copy: `FileView.hasSanitizedImage`, `getDownload` variant `SANITIZED_IMAGE`, the adapter answers `failed` when it has no such copy; or of the server's raster picture `FileView.previewUrl` of the current version); a PDF needs `loadPdfJs`, coloured source files `loadCodeHighlighter`, the
  "Preview" of a Markdown file `renderMarkdown` (`<MarkdownPreview untrusted />` of `./markdown`). `FileViewer` shows one
  file on a wide surface (`FilePreview layout="canvas"`, version choice, download) and, with `canWrite` and the actions
  `saveText` + `saveTextAsCopy`, edits a text file in place (a save never lands on top of a newer version: the adapter
  answers `conflict`, the reader loads the newer version or saves a copy). Its head: `headerContainer` portals it into
  a host's title row; `headerVariant` (`FileViewerHeaderVariant`) `'title'` is the card head (optional `eyebrow`, type
  tile, large name, one facts line, Edit and Download as icon buttons with a tooltip, host `actions` after them, a ⋯
  menu with the version choice and `menuActions` (`DropdownMenuItem`s); never wraps), default `row` the compact
  labelled row (`eyebrow` and `menuActions` ignored). `fileViewerHeadLayoutOf()` answers a `FileViewerHeadLayout`
  (version select, menu, versions in the menu, icon buttons) for a variant. A host action in the
  card head is an icon button with a tooltip (`FileViewerHeadIconButton`). `FileViewer` / `FilePreview` `openAt`
  (`FilePreviewLocation`, a search hit's `fileSearchLocationOf()`) opens a PDF at the page (`PdfPreview initialPage`:
  the pages up to it are shown and brought to the top once drawn), a presentation's PDF rendition at the slide, a text
  or source file at the line (`TextPreview` / `CodePreview` / `CodeText` `initialLine`); a sheet, a picture or Markdown
  as markup opens at the start. Only the preview's own scroll box moves (`scrollPreviewToElement`,
  `scrollPreviewToLine`); pure helpers `pdfPageOfLocation`, `textLineOfLocation`, `initiallyShownPdfPages`,
  `textOffsetOfLine`. `FileView.hasPdfRendition` previews a PDF
  the server renders (`getDownload` variant `PDF_RENDITION`, answer `pending` / `failed` / ready). `FileManager
  variant="compact"` is the manager for a canvas or pane: no tree, a file opens in place, actions by rights.
- **Server vs client.** Hooks and context live in files with `'use client'`; pure helpers (`m`, `formatDateTime`,
  `defineStatusMap`, schemas, conditions) may be called in server code and `metadata`.

## Patterns

### List page

```tsx
const LIST_ID = 'admin.items';
const LIST_KEYS = ['q', 'status'] as const;

export const ItemsScreen = () => {
  const list = useUrlListState(LIST_KEYS, { adapter: useNextUrlStateAdapter({ listId: LIST_ID }), uncounted: ['q'] });
  const [displayMode, setDisplayMode] = useListViewParam(LIST_ID, 'table');
  const query = useItemsQuery(list.debounced);            // the host's data hook
  // wide tables: columns with width / pin / sortKey, then sort={sort} onSortChange={setSort} showRowIndex on the body
  return (
    <EntityListPage
      title="Items"
      toolbar={
        <EntityListToolbar
          search={{ value: list.values.q, onChange: value => list.setValue('q', value), placeholder: 'Search' }}
          activeFilterCount={list.activeFilterCount}
          onClearFilters={list.clear}
          viewToggle={<EntityListViewToggle displayMode={displayMode} onDisplayModeChange={setDisplayMode} />}
        />
      }
    >
      <EntityListBody
        displayMode={displayMode}
        columns={COLUMNS}
        items={query.items}
        getRowKey={item => String(item.id)}
        isLoading={query.isLoading}
        isSearchActive={list.isActive}
        onClearSearch={list.clear}
      />
    </EntityListPage>
  );
};
```

### Form in a drawer

```tsx
const drawer = useEntityDrawer({ adapter: useNextDrawerUrlAdapter() });
const form = useForm<Values>({ defaultValues });
const confirm = useConfirm();                          // ./logic: the provider's dialog
const { confirmDiscard } = useUnsavedChangesGuard(useFormDirty(form), confirm);

<FormDrawer open={drawer.isOpen} onClose={drawer.close} title="Edit item">
  <Form form={form} onSubmit={save}>
    <FormField<Values, 'name'> name="name" label="Name" required>
      {({ field, control }) => <Input {...control} {...field} />}
    </FormField>
    <FormActions
      secondary={
        <Button type="button" variant="outline" onClick={async () => (await confirmDiscard()) && drawer.close()}>
          Cancel
        </Button>
      }
      primary={<FormSubmitButton>Save</FormSubmitButton>}
    />
  </Form>
</FormDrawer>
```

### Form in a dialog, a typed confirmation

```tsx
<FormDialog<Values> open={open} onOpenChange={setOpen} title="Rename item" form={form}
  onSubmit={async values => { await rename(values); setOpen(false); }}
  submitLabel="Save" pendingLabel="Saving…" isPending={isRenaming} isDirty={form.formState.isDirty}>
  <FormField<Values, 'name'> name="name" label="Name">{({ field, control }) => <Input {...control} {...field} />}</FormField>
</FormDialog>

if (await confirm({ title: `Delete ${site.name}?`, confirmVariant: 'destructive', confirmLabel: 'Delete', requirePhrase: site.name })) …
```

### Translations and media in one form

```tsx
const tabs = useEntityTranslations({ fields: ['name'], locales: ['en::FORMAL', 'de::FORMAL'], defaultLocale: 'en::FORMAL',
  translationSaveMode: 'delta' });
// save: tabs.omitScalars(body, ['name']) + translationInfos: tabs.buildSavePayload(values.translations)
// newer copy (answer, reload): const { stored, values, hasDelta } = tabs.rebase(entity, form.getValues('translations'))

<Form form={form} onSubmit={save}>
  <FormErrors error={submitError} />
  <FormTranslatableInput<Values> name="translations.name" label="Display name" tabs={tabs} />
  <FormMediaItemField<Values> name="image" label="Image" alt="" onOpenPicker={openPicker} />
</Form>
```

A server violation on `translations.name` shows with the field's label ("Display name: …").

### Framework screens on the host's api

```ts
export const workersApi = createWorkersApi({ baseApi: adminApi, apiPrefix: '/api/admin/maintenance/workers' });
export const translationsApi = createTranslationsApi({ baseApi: adminApi, apiPrefix: '/api/admin/common', paths: { appTranslations: 'app-translations' } });
```

Call them once at module scope with the host's RTK Query api (the React hooks module); screens take the result as
`api`, links come from the provider's `linkComponent`, writes follow `WriteAccessProvider`, URL state needs the host's
adapters (`urlStateAdapter`, `drawerUrlAdapter`). Workers need mgamadeus/ddd ≥ 3.23.1; the translation routes are the
application's controllers (paths in `README.md`). For reviews and tests: `createStaticWorkersApi(showcaseWorkersData)`.

## Adding a block to the package

Work in the package repository (`src/<entry>/`).

1. Pick the entry by layer: no React → `logic/pure`; hooks without markup → `logic/react`; browser API → `logic/browser`;
   markup → the block entry. Respect the import matrix (`README.md`); a new edge needs a matrix change first.
2. Relative imports name their file (`./Block.tsx`, `../logic/index.ts`); `'use client'` exactly when the file calls a
   hook, `createContext` or `react-dom`; export the block from the entry's `index.ts`.
3. Colours only through role utilities (`bg-card`, `text-muted-foreground`); a new role, property or layer goes into
   `tokens.json` (regenerate the `utilities` lists with `scripts/tokens-utilities.mjs --write`).
4. Texts through `t()` / `m()`; add the hint to `i18n/hints.json` and regenerate `i18n-keys.json` with
   `pnpm i18n:manifest`. The first argument is a plain string literal (`--check` fails on a template placeholder and on
   a condition `t(flag ? 'a' : 'b')`: write `flag ? t('a') : t('b')`); a call nested in another call's replacements is
   read; comments and regular expressions are skipped. A key holds at most 255 characters and no markup (`<id>`):
   a host stores it as an app translation key (255 characters) and strips markup on import; `--check` fails on both,
   write `ID` or a `%placeholder%`. README › texts.
5. Check:

   ```sh
   pnpm typecheck && pnpm test && pnpm build
   node scripts/check-package.mjs --dir .                  # and on the extracted tarball (pnpm pack)
   node scripts/tokens-utilities.mjs && node scripts/build-i18n-manifest.mjs --check
   test/consumer/run.sh <tarball> pnpm <work dir>           # consumer tests on the packed tarball
   ```

## References

- `README.md` — entries and matrix, peers, host setup, provider props, texts, package commands.
- `STANDARDS.md` — how list, detail, form and drawer screens are composed, with full examples.
- `tokens.json` — the host contract; `i18n-keys.json` — the text manifest.
