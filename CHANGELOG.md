# Changelog

All notable changes to `@mgamadeus/ddd-admin-ui`. 0.x: each minor may break; pin the exact version while the package
is in 0.x.

## 0.30.2 (2026-12-23)

### Fixed

- `./markdown`: the lines of `MarkdownEditor` and `MarkdownPreview` are visible in light mode: the line under the
  editor's toolbar, the divider before its preview pane, the blockquote bar, the H1 / H2 underline, `hr` and the table
  borders now use `field-edge` (the field's own edge, foreground with its alpha baked in) instead of `border`. The
  `border` hairline nearly matched a light field fill (about 1.1–1.2 : 1) and vanished; `field-edge` reaches about
  2 : 1 on the card and the field tint in light and about 2.5 : 1 in dark. A host that themed these lines through
  `--color-border` sets `--field-edge` instead. A `MarkdownPreview` outside a field (on a card) also draws its table
  grid, blockquote bar and heading underlines in `field-edge`: visibly heavier than the former `border` hairline.

## 0.30.1 (2026-12-23)

### Fixed

- `./markdown`: `MarkdownPreview` draws tables, table headers and rows, inline code and code blocks (`pre`) on the
  theme's surfaces in light and dark: rows on `card`, even rows, code blocks and inline code on `muted`, borders
  `border`, text `foreground` / `muted-foreground`. Before, the preview library's own palette applied, which in dark
  mode put tables and code blocks on a near-black ground (`#0d1117` / `#161b22`) instead of the card. The variables
  are set inline on the library's root, so they hold against the library's unlayered stylesheet whatever the host's
  CSS order; syntax colours of highlighted code stay the library's. The scrolling wide tables of 0.30.0 are unchanged.
- `./markdown`: `MarkdownEditor` takes the same theme colours on the editor and in its preview pane (tables, code,
  borders, text). The editor no longer paints the library's canvas over the field (white in light, near-black in dark):
  its background is transparent, so the field's fill shows as in every other package field, in light too; the inner
  ring and the toolbar separator use `border`. The preview pane keeps the editor's text size.

## 0.30.0 (2026-12-23)

- **Dialog and drawer findings of a host integration** (additive props; two defaults corrected, see below).
  - `./primitives`: `DialogTitle` uses `leading-tight` instead of `leading-none`, so a title that wraps keeps readable
    lines; a one-line title keeps its size (the box grows by a quarter of the font size). `SheetTitle` had no fixed
    line height and is unchanged.
  - `./form`: `FormDialog titleClassName` (classes of its `DialogTitle`) and `FormDrawer titleClassName` (of its
    `SheetTitle`, default one line cut with an ellipsis; `whitespace-normal leading-snug` lets it wrap).
  - `./form`: `FormActions` in a `FormDrawer` footer keeps the buttons at the end whether or not a change status is
    shown; before, without a change state they moved to the start and a host had to pass `isDirty={false}`, which
    showed "No changes" next to a lone Close. **Default change:** the change status now shows only where a change state
    is known (an RHF form or `isDirty`) **and** the actions have a `primary` (the save) — in the drawer footer and in
    the page's sticky or slotted pill alike; `FormActions` without a `primary` no longer shows "Unsaved changes" /
    "No changes". New `showChangeStatus` decides it explicitly (`true` brings the status back without a primary,
    `false` never). Forms with a primary action look as before. Hosts that passed `isDirty={false}` only for the
    alignment can drop it.
  - `./form`: `FormDrawer` focus props: `initialFocus` (a ref or a CSS selector inside the drawer) takes the focus on
    open, `returnFocus` (a ref or a selector in the document) on close; without a match the Radix default holds.
    `onOpenAutoFocus` / `onCloseAutoFocus` pass through to the content and run first (`preventDefault()` skips the
    package's choice). Type `DrawerFocusTarget`.
  - `./list`: `MultiSelect` gives the full texts as titles: a chip's (cut) label, `+n` the folded picks, the trigger
    every pick.
  - `./markdown`: `MarkdownPreview` makes a table a block of at most the preview's width that scrolls sideways
    (`[&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto`): a wide table no longer widens a phone's page; a
    narrower one looks as before.

## 0.29.0 (2026-12-22)

- **Layout and interaction findings of a host integration** (additive props, defaults unchanged; no host change
  needed).
  - `./next`: a router write of the URL writer (`queueSearchParamsWrite`, behind `useNextUrlStateAdapter`) keeps the
    page's hash (`#section`) as the shallow write already did; before, a filter change dropped the anchor.
  - `./primitives`: `TableHead` and `TableCell` drop the end padding only for a direct child checkbox
    (`[&:has(>[role=checkbox])]:pr-0`, the selection column); before, any cell holding a checkbox deeper inside (a tile
    with a checkbox) lost its padding.
  - `./list`: `EntityListGrid minCardWidth` (also `EntityListBody`, `EntityListGridSkeleton`): the minimum card width
    from `md` on, a number in px or a CSS length (`--entity-grid-min-card-width`); default 320 px with the class as
    before.
  - `./list`: a `'content'` column (`actionsColumn`) under a page-sticky header (`stickyHeader="page"`, two tables) has
    one width in header and body: the body's widest cell, at least the header's own content; before, the header kept
    its own width (40 px against 72 px of buttons). New pure helper `listSplitHeaderTrackTemplates()` in
    `logic/pure/listTracks.ts` (not exported from the entries).
  - `./list`: `EntityListToolbar` keeps the trailing controls within a phone's width (below `sm` the row and each
    direct child may shrink: `min-w-0`, `max-w-full`); from `sm` on unchanged.
  - `./markdown`: `MarkdownEditor hiddenCommands` (also `renderMarkdownEditor({ hiddenCommands })`) leaves the
    editor's own commands out by name (`MarkdownToolbarCommandName`, `MARKDOWN_TOOLBAR_COMMAND_NAMES`: `image`, `link`,
    `quote`, the mode switch `edit` / `live` / `preview`, …), their shortcuts with them; default none.
    `withoutHiddenMarkdownCommands()` is the filter.
  - Toasts: their actions are clickable while a modal dialog or sheet is open. The `Toaster` of `./notify-sonner` turns
    its pointer events back on (Radix turns the body's off), and `DialogContent` / `SheetContent` stay open on a press
    inside a toast region (`[data-sonner-toaster]`, or a host's own toaster marked `data-toast-region`); a host's
    `onInteractOutside` runs first. Before, the action could not be pressed until the drawer was closed.

## 0.28.1 (2026-12-22)

- **Markdown editor: four findings of the first host integration** (`./markdown`, no host change needed).
  - A picture left without an address and without a description (`![](medium:x "Text")` whose `resolveUrl` answered
    null) shows a muted placeholder with its title, else the translated word `[Image]` (key `Image`, context
    `markdown-image-placeholder`); before, nothing. `rehypePicturesWithoutSource` takes the word as an option
    (`[rehypePicturesWithoutSource, 'Bild']`, default `MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK`); new
    `describePictureWithoutSource()`. A host wrapper for this can go.
  - The lists of the editor's preview keep their bullets and numbers under Tailwind's preflight (as `MarkdownPreview`
    already did).
  - The tooltips and accessible names of the editor's own toolbar buttons are package texts (context
    `markdown-toolbar`: `Bold`, `Italic`, `Strikethrough`, `Link`, `Image`, `Bulleted list`, `Numbered list`,
    `Checklist`, `Code`, `Code block`, `Quote`, `Horizontal line`, `Edit`, `Edit and preview`, `Preview`) followed by
    the shortcut (`MARKDOWN_TOOLBAR_SHORTCUTS`); before, fixed English (`Add bold text (ctrl + b)`).
  - A host command that cancels (null) or fails gives the focus back to the text with the selection of the start;
    before, it stayed on the toolbar button. A host's own focus before opening its dialog can go.

## 0.28.0 (2026-12-21)

- **Markdown editor and preview fixes from the first host integration** (`./markdown`).
  - A picture left without an address (the host's `resolveUrl` answered null, the sanitiser dropped the address) is
    drawn as its description in a muted placeholder (`rehypePicturesWithoutSource`,
    `MARKDOWN_IMAGE_PLACEHOLDER_CLASS`), or not at all without one; before, a broken `<img>` without `src`. It runs
    after the sanitiser, independent of the remark plugins: a host plugin that wraps `remark-directive` for this can go.
  - Links of the editor's preview and of a trusted `MarkdownPreview` to another origin open in a new tab with
    `rel="noopener noreferrer"` (`rehypeOtherOriginLinks`, `isOutsideMarkdownLink()`); before, a click left the editor
    and lost unsaved input. A protocol-relative `//host/…` link counts as the host it names. Same-origin and relative
    links, anchors and `mailto:` stay in the tab.
  - The focus stays in the text after a host command answered, also when a package dialog was open in between: a
    package dialog (`DialogContent`, `FormDialog`, `useConfirm`) returns the focus on close only while nobody else holds
    it, and the editor puts it back for a short while when a dialog returns it to the toolbar or the body
    (`decideMarkdownFocusAfterCommand()`, `MarkdownFocusWatchState`, `MARKDOWN_FOCUS_WATCH_MS`,
    `MARKDOWN_FOCUS_WATCH_INTERVAL_MS`). A host's deferred focus is no longer needed.
  - The heading buttons of the `full` toolbar are `H1`, `H2`, `H3` the size of the other icons, labelled through the
    package's texts (new key `Heading %level%`, context `markdown-toolbar`); before, large English texts that wrapped the
    toolbar. New `MarkdownEditor headingLevels` (`MarkdownHeadingLevel[]`, default `DEFAULT_MARKDOWN_HEADING_LEVELS`,
    `[]` for none; `normalizeMarkdownHeadingLevels()`).
  - **Breaking:** `MarkdownLibrary.toolbars.full` no longer holds the heading commands; they are
    `MarkdownLibrary.toolbars.headings` (levels 1 to 6, index 0 = level 1). **Host action:** a host that passes
    `toolbars.full` (from `loadMarkdownLibrary()` or `useMarkdownLibrary()`) to its own editor appends the levels it wants,
    for the old toolbar `[...library.toolbars.full, ...library.toolbars.headings.slice(0, 3)]`. A host that uses
    `MarkdownEditor` / `renderMarkdownEditor` changes nothing: the `full` toolbar still offers levels 1 to 3, now as the
    compact `H1` to `H3` buttons (`headingLevels` to choose others).

## 0.27.0 (2026-12-21)

- **The host's own markdown notation in `./markdown`** (additive). Nothing changes for a host that passes none of the
  new props; `untrusted` previews ignore all of them.
  - `MarkdownEditor toolbarCommands` (`MarkdownEditorCommand`: `id`, `icon`, `label`, `run`): host buttons after the
    editor's own, in both toolbars. `run` gets a `MarkdownEditorSelection` and answers a `MarkdownEditorCommandResult`
    (or null to cancel), also async, so the host can open a dialog in between; if the text changed meanwhile, the
    range is re-validated (`resolveMarkdownCommandRange()`, `executeMarkdownEditorCommand()`).
  - `resolveUrl` (`MarkdownUrlResolver` → `MarkdownResolvedUrl`) on `MarkdownPreview` and the editor's preview: the
    addresses of pictures, links and definitions with a scheme of their own are resolved to a web or relative URL
    with an optional title. Any other answer leaves the address to the sanitiser as before
    (`isPermittedResolvedMarkdownUrl()`, `remarkResolveMarkdownUrls`).
  - `directives` (`MarkdownDirectiveComponents`, `MarkdownDirectiveProps`): inline directives `:name[content]{…}`
    drawn by host components. The host imports `remark-directive` (`^4`) itself and passes it as `remarkDirective`
    (no new peer: a bundler resolves even a dynamic import of an absent package at build time). Their attributes are
    strings, never HTML. Unknown names, block directives and every directive without `remarkDirective` stay their
    source text.
  - `<MarkdownEditor ref>` → `MarkdownEditorHandle` with `revealRange(from, to)` (select, focus, scroll into view) and
    `focus()`.
  - `useMarkdownPreviewPipeline()` exposes the combined pipeline. README "Markdown: the host's extensions".

## 0.26.1 (2026-12-16)

- **Two file tiles fit a narrow file area again** (`./files`): the file grid's narrowest tile is the CSS custom
  property `--file-tile-min-width`, default 200 px (was a fixed 220 px): `FILE_TILE_GRID_CLASS` is
  `repeat(auto-fill, minmax(min(100%, var(--file-tile-min-width, 200px)), 1fr))`. With a side menu and a place
  navigator beside the manager, a laptop window leaves a file area of about 440–455 px; two 220 px tiles and the 12 px
  gap needed 452 px, so 0.26.0 showed one tile there. Two tiles now fit from 412 px. A host sets the variable on the
  manager or an ancestor to choose its own minimum (listed in `tokens.json`). `FILE_TILE_MIN_WIDTH_PX` is 200, the
  variable's fallback; new export `FILE_TILE_MIN_WIDTH_VARIABLE`. **Host action:** a host that copied the grid formula
  into its own `[data-slot="file-tile-grid"]` rule to change the minimum can drop that rule and set
  `--file-tile-min-width` instead. Wider managers may show one column more than in 0.26.0.

## 0.26.0 (2026-12-16)

- **Tile pictures are never cropped** (`./files`, `./search-hit`; visual change): a file tile and a trash card draw
  their picture whole (`object-contain`), centred on the tile's ground, in a media box of a fixed 4:3 shape instead of a
  fixed height; a PDF or Office file shows its whole first page, not its top strip. The tile grid fills the manager's
  width with tiles of at least 220 px (`repeat(auto-fill, minmax(min(100%, 220px), 1fr))`) instead of 1 to 4 fixed
  columns, so a wide list gets more tiles, never flat strips. The file search's picture tiles and its preview column
  show the whole picture or page too. `fileTileSizesOf(file, cellWidth, cellHeight, fit)` takes the fit (default
  `contain`) and sizes `srcset` by the drawn width, so a portrait or a page loads a smaller picture. **Switch:**
  `tileImageFit: 'cover'` on `FileManager` (also `FileCard`, `FileSearch`; `FileSearchHitTile` `imageFit`) restores the
  covering look. New exports: `FileTileImageFit`, `DEFAULT_FILE_TILE_IMAGE_FIT`, `fileTileImageClassOf`,
  `FILE_TILE_GRID_CLASS`, `FILE_TILE_MIN_WIDTH_PX`, `FILE_TILE_MEDIA_ASPECT_CLASS`; `FileSearchHitImageFit`,
  `FileSearchHitTileProps`. The media box carries `data-slot="file-tile-media"` and `data-image-fit`, the grids
  `data-slot="file-tile-grid"`. The search rows' 52 px squares keep covering.
  **Visible default change, hence a minor in 0.x:** every host that updates sees whole pictures with a ground around
  them, taller 4:3 tiles and a different column count, without changing code. **Keep the old look:** pass
  `tileImageFit="cover"` to `FileManager` (it reaches the tiles, the trash cards and the file search; a host's own
  `FileCard` / `FileSearch` take the same prop, `FileSearchHitTile` takes `imageFit="cover"`): the picture fills the box
  and is cut again, a page keeps its top. The 4:3 box and the 220 px grid have no prop; a host that needs the former
  fixed height or column counts styles `[data-slot="file-tile-media"]` / `[data-slot="file-tile-grid"]` in its own CSS.

## 0.25.4 (2026-12-16)

- **The file manager's place navigator ends above the host's foot bar** (`./files`, `FileManager` with `navigator`):
  the column carries `data-files-navigator` (`sticky` on a page that scrolls, `fill` in a page-fill manager;
  `FILES_NAVIGATOR_PLACEMENTS`), a public styling hook. From `md` its sticky place and height are the rule
  `[data-files-navigator='sticky']` in `components.css`: below `--nav-h` + 0.75rem, as tall as the window less the
  optional `--files-navigator-bottom-inset` (`FILES_NAVIGATOR_CSS_VARIABLES`; default 0.75rem + the larger of
  `--floating-foot-inset` and `--ddd-composer-band-height` + the safe area, the inset rule of the search preview
  column). The place list scrolls inside, so Trash and the navigator's foot stay reachable. A host with
  `--floating-foot-inset` or the composer band needs no rule. **Host action:** drop a host rule that targets the
  column's `md:sticky` class (e.g. `aside.md\:sticky { … }`, a height fix above a foot bar): the class is gone, so the
  rule no longer matches, and the package rule now does its work. A host with another foot bar sets
  `--files-navigator-bottom-inset` instead; other styling goes through `[data-files-navigator]`. Without a foot bar the
  height is unchanged.

## 0.25.3 (2026-12-16)

- **The "Ask the assistant" banner of the file search spans the whole row** (`./files`, `FileSearch` with `onAsk`): it
  carries `col-span-full`, so a grid parent (the picture grid view, a host layout) gives it every column instead of one
  tile cell.
- **Text key without markup:** "Links of the form drive/<id> are not supported here." is now "Links of the form
  drive/ID are not supported here." A host's import strips `<id>` as markup, so the stored key no longer matched the
  text. A host that translated the old key translates the new one.
- **`build-i18n-manifest --check` (`ddd-admin-ui-i18n-manifest`) fails on a key a host cannot store:** longer than 255
  characters (the key column of a host's translations) or holding markup like `<id>`. The same two limits as
  `ddd-server-messages build --check` of `mgamadeus/ddd` 4.7.2 for the server messages of the PHP packages.

## 0.25.2 (2026-12-16)

- **The preview box always shows that it waits** (`./files`, `FilePreview`): a rendition the server still converts
  (`pending`) now shows the waiting box of `FilePreviewWaiting` (the file's icon, a turning spinner, "The preview is
  being prepared …") instead of the plain line without a spinner; and a first `getDownload` still unanswered after
  about a second (a large file a connected drive fetches before it answers) switches from the empty Skeleton to that
  waiting box. The first moment keeps the Skeleton, so a fast preview does not flash a spinner. No new text key, no
  API change. Pairs with ddd-clouddrive 2.24.0, whose rendition route answers the first preview of a large
  connected-drive file at once as `pending` (`reasonCode` FETCH_PENDING): with it the box shows the waiting box from
  that first answer; with an older ddd-clouddrive the slow first answer shows it after about a second.
- **Docs: a custom property derived from `--ddd-composer-band-height` is declared on `body`, not `:root`.** The composer
  writes the band height on `body`; a value computed from it on `:root` reads its fallback (0px), so a bar it should
  lift stays behind the composer.

## 0.25.1 (2026-12-15)

### Fixed

- **The preview box waits for a link the adapter is still waiting for** (`./files`): `FilePreview` now passes
  `FileDownloadOptions.onWaiting` with its `getDownload` calls (preview, `PDF_RENDITION`, `SANITIZED_IMAGE`). While the
  adapter waits and asks again by itself (a connected drive's file whose malware check still runs) the box shows the
  new `FilePreviewWaiting` (`FilePreviewWaitingProps`): the file's icon, a turning spinner and the adapter's line
  ("Being checked – the preview opens by itself"), and opens the file by itself when the answer comes; before, the
  preview of an Office file showed a static "Try again in a moment" and never opened. Additive: an adapter that never
  calls `onWaiting` draws as before; no new text key (without a line from the adapter the box says "The preview is
  being prepared …"). Host notes: ddd-clouddrive 2.22.1 reports the wait of a connected drive's preview.

## 0.25.0 (2026-12-15)

### Added

- **The picture's AI description in the file drawer** (`./files`): `FileDetailView.aiDescription`
  (`FileAiDescriptionView`: `text`, `generatedAt`, `model`, `languageCode`; pure `fileAiDescriptionOf`) is shown in
  full as its own block under the preview, titled "Description (AI)", with an "AI-generated" mark (the model as its
  tooltip) and the date. It comes with the file's detail, so it shows also when the file was not opened from a search.
  Model output: one plain text node, never HTML or markdown. No description, no block. New text keys with hints:
  `Description (AI)` and `AI-generated` (context `file-ai-description`). Host notes: ddd-clouddrive 2.22.0 fills it
  from drive service 3.17.0; translate the two keys (German proposals in the hints: „Beschreibung (KI)“,
  „KI-generiert“).
- **The drawer's Download waits with a spinner** (`./files`): an adapter whose link is not ready yet (a connected
  drive's file whose malware check still runs) calls `FileDownloadOptions.onWaiting` (`FileDownloadWaitingNotice`);
  the manager then disables the drawer's Download with a spinner (`FileDrawer` `isDownloadWaiting`) until the download
  starts or fails. New text key with a hint: `Being checked – the download starts by itself` (context
  `file-download`). Host notes: ddd-clouddrive 2.22.0 reports the wait of a connected drive's file; an adapter that
  does not call it is unchanged.
- **A description match in full in the search preview** (`./files`, `./search-hit`): a hit whose one matched place is
  its description, tags or a picture's AI caption (`FileSearchHitTextFields.matchedPart` `DESCRIPTION`, or rank class
  `DESCRIPTION_WORDS`; `isFileSearchDescriptionMatch`) is shown in full in the preview instead of being cut after two
  lines; one longer than `FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS` (280) starts folded at six lines with a "More" /
  "Less" toggle (`isFileSearchDescriptionFoldable`). New text keys with hints: `More`, `Less` (context
  `file-search-description`). Host notes: ddd-clouddrive 2.22.0 passes `matchedPart`; a host with its own search hook
  passes the service's `matchedPart` (without it, only `DESCRIPTION_WORDS` hits count).
- **Picture, name and place of the search preview are clickable** (`./files`): in the preview column beside the hits
  the large picture and the file name open the file's details (the drawer in its folder, `file=<id>` in the URL, as
  "Open" does), the place path opens the folder (as "Show in folder"). Real buttons with a focus ring
  (`FILE_SEARCH_PREVIEW_LINK_CLASS`), reached by Tab. New text keys with hints: `Open %name%`, `Show the folder
  %place%` (context `file-search-preview`, screen-reader labels). Host notes: nothing to wire (the manager opens the
  drawer and the folder itself).
- **Text keys of this version** (host notes): seven new keys, each with a hint in `i18n/hints.json` — `Description
  (AI)`, `AI-generated`, `Being checked – the download starts by itself`, `More`, `Less`, `Open %name%`, `Show the
  folder %place%`; they go into the host's text export. The fields come with ddd-clouddrive 2.22.0 (on drive service
  3.17.0); on an older ddd-clouddrive the drawer shows no AI block, Download does not wait visibly and only
  `DESCRIPTION_WORDS` hits count as description matches — no error.

### Fixed

- **The search preview stays in view on a long list** (`./files`): with many hits (list and tile view) the preview
  column scrolled away with the page, so a hit chosen further down had its preview out of the window. From `lg` the
  column is now sticky below the page chrome and scrolls on its own when it is taller than the window
  (`FILE_SEARCH_PREVIEW_COLUMN_CLASS`, rule `[data-file-search-preview-column]` in `components.css`), and it ends above
  the host's bar at the window's foot, so "Show in folder" is no longer cut off by an agent bar. Host notes: two
  optional custom properties (`FILE_SEARCH_PREVIEW_CSS_VARIABLES`): `--file-search-preview-top` (default `--nav-h` +
  1rem) and `--file-search-preview-bottom-inset` (default 1rem + the larger of `--floating-foot-inset` and
  `--ddd-composer-band-height` + the safe area). A host whose bottom bar sets neither of those sets
  `--file-search-preview-bottom-inset` to the bar's height (e.g. `calc(5.5rem + env(safe-area-inset-bottom))`).

## 0.24.0 (2026-12-14)

### Added

- **Result sets in the file search** (`./files`): a place's answer may come as independent sets, one per source it
  covers — each chosen connected drive of the drives tab (`FileSearchPlaceResult.sets`, `FileSearchResultSetView`:
  `key`, `label`, `status`, `hits`, `count`, `countIsAtLeast`, `belowCutCount`, `hasMore` / `onLoadMore` /
  `isLoadingMore`, `note`, `errorDetail` / `onRetry`, `unappliedFilters`). With two or more sets a row of set chips (with counts) under the place tabs chooses
  the set; the list, the arrow keys, the counter and "Show more" belong to that set only — no merged list of the
  drives, the "Show more" of one set never pages another. Pure `fileSearchSetsOf`, `fileSearchActiveSetKeyOf`,
  `fileSearchResultOfSet`. New text key with a hint: `Result sets of this place` (context `file-search`). A host that
  sends no sets is unchanged. Host notes: ddd-clouddrive 2.21.0 answers its connected drives as sets; a host needs
  this version to see them (an older admin-ui ignores `sets` and draws only the place's own fields). A host with its
  own `useFileSearch` fills `sets` with one entry per chosen connected drive, each with its own `onLoadMore` /
  `onRetry`; one set or none keeps the place's fields. The new text key goes into the host's text export.

## 0.23.0 (2026-12-14)

### Added

- **Source, space and further filters in the file search** (`./files`, `FileSearchOptions.filters`,
  `FileSearchFilterOptions`; each off unless the host sets it): **Source** ("All sources" by default, "Own drive" = our
  spaces without connected drives, each connected drive; several at once), **Spaces** (one, several or all of our
  areas, `spaceIds`), **Uploaded by** (Me / a person through `useUploaders`), **Created** (periods or a chosen range)
  and **Origin** (Upload, Agent, Copy, Import, Migrated). The manager takes the choices from its `areas`
  (`filters.sources.connectedDriveKeys` marks the connected drives) and keeps them in the URL (`ssource`, `sspace`,
  `sby`, `smine`, `screated`, `scfrom`, `scto`, `sorigin`); a choice without our spaces drops the "all areas" tab, one
  without a connected drive the drives tab. New request fields `FileSearchRequest.sources`, `uploadedBy`,
  `createdByMe`, `createdFrom`, `createdTo`, `origins` (all optional: absent = as before). The pure
  `fileSearchSourcePlanOf()` tells a search hook which requests to send (our spaces with `spaceIds`, each chosen
  connected drive on its own route, side by side) with their parameters (`fileSearchFilterParametersOf()`), leaving
  out of a drive what it cannot apply.
- **Unapplied filters are named** (`FileSearchPlaceResult.unappliedFilters`, `FileSearchUnappliedFiltersView`): a
  source that did not apply a filter (a connected drive without "Uploaded by" or "Origin") gets a line above the list
  ("Google Drive: Uploaded by, Origin not applied").
- New texts (keys in `i18n-keys.json` with translator hints): `Source`, `All sources`, `Own drive`, `%count% sources`
  (`file-search-source`); `Spaces`, `All spaces`, `%count% spaces` (`file-search-space`); `Upload`, `Agent`, `Copy`,
  `Import`, `Migrated`, `%count% origins` (`file-search-origin`); `Uploaded by`, `Uploaded by me`, `Created`,
  `Origin`, `Type`, `Changed`, `Size`, `Content` (`file-search-filter`); `%source%: %filters% not applied`,
  `Loading …` (`file-search`).

### Adoption

- A search hook honours the filters before the host turns them on: read `request.sources` (or call
  `fileSearchSourcePlanOf(request, connectedDrives)`) and send only the chosen sources, `spaceIds` for the chosen
  spaces, and the parameters of `fileSearchFilterParametersOf()` on the cross-space and per-space search; answer what
  a drive did not apply as `unappliedFilters`.

## 0.22.1 (2026-12-13)

### Fixed

- **File search picture grid** (`./files`, `./search-hit`): the tiles have one minimum width (108 px, `auto-fill`) in
  every layout, so a narrow pane (the preview column open, a phone) shows fewer columns instead of five tiles of about
  60 px whose names ran into each other. The grid used viewport breakpoints (`xl:grid-cols-5`), not the pane's width.
- **Middle-cut names never leave their box** (`FileSearchMiddleTruncatedText`, the file manager's `FileNameText`): the
  head keeps room for its ellipsis, and the kept end shrinks (with an ellipsis) only after the head; before, the end
  never shrank, the head collapsed to nothing without an ellipsis and the end ran over the next tile.

## 0.22.0 (2026-12-13)

### Added

- **A file opens where a search hit is** (`./files`): `FileViewerProps.openAt` / `FilePreviewProps.openAt`
  (`FilePreviewLocation`, the location of `fileSearchLocationOf()`) opens a PDF at the page (`PdfPreview initialPage`:
  the pages up to it are shown, then brought to the top of the preview once drawn), a presentation's PDF rendition at
  the slide, a text or source file at the line (`TextPreview` / `CodePreview` / `CodeText` `initialLine`). A sheet, a
  picture, Markdown as markup and an older version open at the start. Only the preview's own scroll box moves, never
  the page. Pure helpers `pdfPageOfLocation`, `textLineOfLocation`, `initiallyShownPdfPages`, `textOffsetOfLine`; DOM
  helpers `scrollPreviewToElement`, `scrollPreviewToLine`.
- **File search, release 2 of the drive's search answer** (`FileSearchPlaceResult`): `correctedQuery` /
  `originalQueryHadNoHits` draw "Showing results for X · Search for Y instead" (the second part asks again with
  `FileSearchRequest.literalQuery`, `FileSearchProps.onSearchLiteral`); `didYouMean` alone stays "Did you mean Y?".
  `isMeaningUncertain` adds a quiet note, `orderedBy: 'MODIFIED'` (and every answer without words) heads the list
  "Newest first" without reason marks, `countIsAtLeast` shows `40+`, `errorDetail` carries a failure's raw text (shown
  only behind "Details" with `FileSearchOptions.showErrorDetails`), `bestMeaningSimilarity` /
  `meaningSimilarityAtRank5` and `FileSearchHitView.meaningSimilarity` are carried, not shown.
- **Reasons** `In the description` (rank class `DESCRIPTION_WORDS`) and `via translation: eye` (`TRANSLATED_WORDS`
  with the hit's `translatedTerm`); `FileSearchHitLabels.description` / `translation` (optional, English defaults).
- **Recognised filters taken in:** a recognised type or changed range (`*.pdf`, `since december`) leaves the field and
  becomes the filter; the chip's ✕ gives the words back and takes the filter out
  (`fileSearchRecognizedFilterPatchOf`, `fileSearchRecognizedFilterUndoOf`, `fileSearchWordsWithout`,
  `FileSearchProps.appliedRecognizedFilters`).
- `FileSearchOptions.assistantName`: the assistant button reads "Ask <name>" (absent: "Ask the assistant").
- `./search-hit`: `FileSearchMiddleTruncatedText` / `fileSearchMiddleTruncatedSegmentsOf` (a tile's name on one line,
  cut in the middle so the end stays visible); `FileSearchHitRow` / `FileSearchHitTile` take `picture` (a host's own
  picture element) and `showReason`.

### Changed

- **Breaking (`./search-hit`, `./files`): `fileSearchReasonOf` returns `FileSearchReason | null`** — `null` when
  nothing matched (a filter-only answer); it no longer falls back to "Name". A host reading `.kind` reads `?.kind`;
  `FileSearchReasonMark` draws nothing then.
- Search hit thumbnails load through the manager's picture queue (`imageLoadConcurrency`, default 8 at once, near the
  viewport only) like the folder grid; a refused picture (429 / 503) is asked again after 1 s, then 2 s, 5 s and 10 s
  (`IMAGE_LOAD_RETRY_DELAYS_MS`, was 1, 2, 4 s); the family icon stands while it waits, never a broken picture.
- A failed place shows a plain sentence and Try again, never the host's `note` or a server class name; its tab's
  warning says "Could not be searched".
- At 360–390 px: the area header's buttons wrap (no sideways page scroll in any scope); while a search has words the
  area header folds to its actions so the field, the place tabs and the first hits fit the first screen; the path is
  one line "… › parent › current"; the place tabs fade at the right edge.

### Fixed

- The search place survived no reload: a write with words always sets `sscope` (`fileSearchValuesPatchOf`), and a
  search URL without it, a folder open, searches the folder while the folders load.
- React key warning of the start panel's recent searches.
- A place without a result (never asked, or its count skipped by the host) no longer spins forever; a count skipped
  is shown without a number.
- "Best first", the periods and the other sort labels are translated (their context was lost); the preview's open
  button uses the verb key ("Öffnen", not "Offen").

## 0.21.0 (2026-12-13)

### Added

- **The file search** (`./files`, boards SU-A1 … SU-R1): `FileManagerProps.search` (`FileSearchOptions`) opens
  `FileSearch`: one field that always looks at names, content and meaning (no Here / Everywhere switch, no "in
  content" switch; `/` or ⌘/Ctrl+K), the place as tabs with counts (the open folder with its subfolders → the area →
  all areas → connected drives; Tab widens one step), one list best first with the reason (Name · Content with page /
  slide / sheet / line · Meaning), the place as a path and the marked words (yellow literal, turquoise meaning),
  weaker hits folded below the cut ("N weaker hits hidden", Show), the grid by itself when most hits are pictures, a
  preview column (a sheet on a phone) with every match of the file, filters as buttons with counts (type; today, 7
  days, 30 days, this year, "Choose period"), "Did you mean", recognised filters as chips, an assistant banner for a
  question (`onAsk`), honest states (names first while content and meaning come, nothing here but elsewhere, really
  nothing, files not yet searchable, a failing drive with Try again) and a start panel while the field is empty
  (recent searches and recently opened files in local storage, quick filters, keys). Listbox / option semantics with
  the field as combobox, the count in a live region, no interactive element inside a hit. The host's
  `useFileSearch(request)` answers `FileSearchState` built on the drive's search answer (`rankClass`,
  `nameHighlights`, `passage`, `passageHighlights`, `page`, `pageKind`, `line`, `belowCutCount`, `scope`;
  `meaningMatchText` and `unreadableFileCount` from drive service 3.9.0 / ddd-clouddrive 2.9.0; the still reserved
  `facets`, `didYouMean`, `recognizedFilters`, `furtherMatches`);
  every field past `status` and `hits` is optional and its counter, chip or line stays hidden while it is null. Pure
  helpers: `fileSearchRequestOf`, `fileSearchPlacesOf`, `widenFileSearchPlace`, `stableFileSearchOrderOf`,
  `isFileSearchGridPreferred`, `fileSearchKeyActionOf`, `moveFileSearchActive`, the local storage readers and writers,
  `fileSearchHitDataOf`, `FILE_SEARCH_PLACE_SCOPE_KINDS` / `fileSearchPlaceOfScopeKind`.
- **`./search-hit`, a new entry**: one hit of a file search as a presentational block, `FileSearchHitRow` (thumbnail,
  marked name, reason with its place in the file, place path, marked passage) and `FileSearchHitTile` (pictures),
  with `FileSearchMarkedText`, `FileSearchReasonMark`, `FileSearchPlacePath`, `DEFAULT_FILE_SEARCH_HIT_LABELS` and
  the pure `fileSearchReasonOf`, `fileSearchLocationOf`, `fileSearchTextSegmentsOf`, `FILE_SEARCH_RANK_CLASSES`.
  Plain props (`FileSearchHitData`), texts as `labels`, no store, router, provider or other entry: a chat widget or a
  canvas draws search hits like the file manager. `./files` draws its hits with it.
- `FileListToolbarSearch.onFocus` (optional): the toolbar field reports its focus (the file search opens on it).
- Token manifest: `bg-brand/30` (the turquoise mark of a match by meaning) is listed under `brand`.

### Host / operator

- **The file search, opt-in, nothing breaks:** without `search` the manager behaves as before (`areaSearch`, Here /
  Everywhere). To adopt it pass `search={{ useFileSearch, connectedDrives }}` with a stable hook that maps the
  drive's search answer to `FileSearchState` (`@mgamadeus/ddd-clouddrive` 2.9.0's screen hook, `createCloudDriveFileSearchHook`,
  is the reference for that mapping; its drive screen switches to the file search by itself). With `search`, `areaSearch` is ignored: it is **deprecated** and stays working for hosts without
  `search`. New URL keys `speriod`, `ssort`, `sweaker` beside `sq`, `sscope`, `sfamily`, `sfrom`, `sto` (renamable
  with `urlKeys`); a host page using those names for its own state collides with them. Recent searches and recently
  opened files are kept in local storage under `ddd-admin-ui.file-search.*` (`storageKey`; `null` keeps none).
- **`./search-hit`:** new entry, no peer change; a host that draws hits outside the manager maps its hits to
  `FileSearchHitData` and passes translated `labels`.

## 0.20.0 (2026-12-13)

### Changed

- **files: the list's search is no longer named "search file names".** With a drive adapter it searches names, words
  and meaning of the files (`@mgamadeus/ddd-clouddrive`: the open folder and its subfolders), so its accessible name
  is "Search files" (`Search files__file-search`, placeholder `Search files…__file-search`) and, in the header's "Here"
  scope, "Search in this folder and its subfolders" (`Search in this folder and its subfolders__file-search`). The
  keys `Search file names` and `Search file names…` are gone: a host's translations of them move to the new keys.

### Added

- **A grid tile loads the smallest picture that covers it** (`./files`): `FileView.tileSources` (optional,
  `FileTileSource`: `url`, `width`, `height`) lists the sizes the server made of a picture (e.g. a 320 px thumbnail and
  a 960 px tile picture). With two or more, the tile's `<img>` carries `srcset` (`fileTileSrcSetOf()`) and `sizes` for
  the cell its placeholder measured (`fileTileSizesOf()`: the width a covering picture is drawn at, a wide picture in
  a flat cell included); the browser picks by the screen's pixel density. `src` stays the tile picture.
- **A text file's tile shows its first lines** (`./files`): `FileView.previewExcerpt` (optional, plain text: the first
  lines of a text, code, CSV or Markdown file the server read, at most 8 lines / 600 characters) is drawn on a grid
  tile and a grid card without a picture as a text node in a monospace `<pre>`, clipped by the tile, the type badge
  kept; never markup, never Markdown. A picture wins over it. `fileTileExcerptOf()` (with
  `FILE_TILE_EXCERPT_MAX_LINES`, `FILE_TILE_EXCERPT_MAX_CHARACTERS`) says what a tile draws. Office documents with a
  first-page picture of the server (`tileUrl`) show it like a PDF, cropped from the top, with no change here.

### Host / operator

- **Tiles: nothing to change:** without `tileSources` a tile draws its one URL as before. An adapter that
  knows several sizes of its pictures fills `tileSources` (the drive's adapter of `@mgamadeus/ddd-clouddrive` does).
- **Text tiles:** without `previewExcerpt` a text file's tile shows its icon as before. An adapter whose server sends the
  first lines of a file (the drive's `previewExcerpt` of list items) passes them through unchanged.
- **Translations (the one break, 0.x minor):** a host that translates the file manager's search field itself moves its
  texts of `Search file names` / `Search file names…` to `Search files__file-search`, `Search files…__file-search` and
  `Search in this folder and its subfolders__file-search` (`i18n/hints.json` suggests the German texts).

## 0.19.0

### Added

- **The file grid caps its picture loads** (`./files`): `FileManagerProps.imageLoadConcurrency` (default 8,
  `DEFAULT_IMAGE_LOAD_CONCURRENCY`; `null` = no cap). A tile asks for a slot only once it comes near the viewport, so
  pictures still load only near the viewport (the queued `<img>` itself is not `loading="lazy"`, so a tile scrolled past never holds a slot); a folder of 60 pictures no longer fires 60 loads at once.

### Fixed

- **Tiles and the preview recover from a busy host** (`./files`): a picture that fails to load (a drive answering 503
  or 429 with `Retry-After`, or any other error: an `<img>` error carries no status) is tried again after 1 s, 2 s and
  4 s (`IMAGE_LOAD_RETRY_DELAYS_MS`) with a fresh `<img>` of the same, unchanged URL, and only then shows the family icon
  (the preview: "This image could not be shown."). Before, about a third of a large folder's tiles stayed icons until a
  reload. Also in the picker's tiles.

### Host / operator

- **Nothing to change, nothing breaks:** `FileManager` caps its grid at 8 picture loads at once without a new prop;
  tiles, picker tiles and the preview retry on their own. No adapter, service, peer range, token, CSS or text change.
- **New prop** `FileManagerProps.imageLoadConcurrency` (optional): default 8 (`DEFAULT_IMAGE_LOAD_CONCURRENCY`); a
  host whose file host takes more parallel requests raises it, `null` turns the cap off (the tiles still load only
  near the viewport).
- **`FileCard` outside a `FileManager`** (a host's own grid): its picture retries a failed load (1 s, 2 s, 4 s) but has
  no cap, since the queue comes from `FileManager`.
- A tile of a failing host now shows an empty placeholder for up to about 7 s (the retries) before its family icon.

## 0.18.0

### Added

- **A newest version above the size limit of the malware check has its own state** (`./files`): `FileView` takes
  `newestVersionReasonCode` and `newestVersionScanLimitBytes`; `newestVersionStateOf()` answers `tooLargeForCheck` for
  `BLOCKED` with the code `FILE_SCAN_LIMIT_REASON_CODE` (`SCAN_TOO_LARGE`), with its own badge, title and calm sentence
  (locked until it can be checked, checked again by itself once the limit allows; the current version stays) instead
  of "New version refused: type not allowed". The banner's line names the limit (`newestVersionDetailPartsOf()`,
  "Limit of the malware check: %limit%") and never prints the server's raw English reason for a reason with a code.
  Three new translation keys with hints (German wording in the hints).

- **Server-made pictures in tiles and previews** (`./files`): `FileView` takes `tileUrl` (a ~960 px picture for the
  grid) and `previewUrl` (a ~2048 px picture for the preview). Tiles show `tileUrl`, falling back to `thumbnailUrl`
  (`fileTileUrlOf()`; picker rows `fileThumbnailUrlOf()`); the preview of an image (also HEIC, and an SVG without a
  sanitised copy) shows `previewUrl` without fetching the original (`filePreviewDirectUrlOf()`).

### Changed

- `filePreviewKind()`: a `thumbnailUrl` no longer makes an image of a type the browser cannot show (HEIC) an inline
  picture; only `previewUrl` stands in for it. A host that gave such images a thumbnail and relied on the original
  opening inline now gets the family icon in the preview unless it passes `previewUrl`.
- `FileNewestVersionState` gains `tooLargeForCheck`: a host that defines its own map over the states adds the entry.

### Fixed

- `NewestVersionDetail` (the banner line under a newest version's state) is a client component (`'use client'`): the
  package check refused the build without it (added by the knowledge pass).
- The preview of an OLDER version of a HEIC or an SVG without a sanitised copy shows the icon: `previewUrl` is the
  current version's picture, and the older version's preview asked `getDownload` for its uploaded bytes as an inline
  picture (variant `PREVIEW`), which the package never does for an SVG (added by the knowledge pass).

### Host / operator

- **Service:** tiles and previews of HEIC / SVG and the scan-limit banner need a file API that delivers the picture
  URLs and the reason code with the limit. For the drive that is `mgamadeus/ddd-clouddrive-server` 3.5.0 (preview
  facts of file cards and list items, `SCAN_TOO_LARGE` with the limit of the check) behind a client that maps them;
  an older service or an adapter that does not fill the fields keeps today's look, nothing breaks.
- **Adapter:** fill `FileView.tileUrl` and `FileView.previewUrl` only with pictures that are ready (a URL the
  browser can load; the drive: the preview kinds `TILE` / `PREVIEW` the service reports for the shown version), and
  `newestVersionReasonCode` / `newestVersionScanLimitBytes` from the newest version's reason code and limit.
- **Behaviour change, check before adopting:** an adapter that gave HEIC (or another type the browser cannot show) a
  `thumbnailUrl` and relied on the preview opening the original inline now gets the family icon there; pass
  `previewUrl` instead. A host map over `FileNewestVersionState` (a `Record`) must add `tooLargeForCheck`, else its
  type check fails.
- **Texts:** three new keys (the `tooLargeForCheck` label and description, "Limit of the malware check: %limit%");
  re-run the text export (until translated they show in English).
- No peer range, token or CSS change; no server setting.

## 0.17.0

### Added

- **The adaptive menu shell** (`./shell`). All optional; a host that sets none renders as before (the server HTML of
  the shell gains only the row marks `data-nav-row`, `data-nav-depth`, `data-nav-group-toggle` and
  `data-nav-child-list`, and `--ddd-content-inset-left` is published on `<body>`).
  - `navLayout="adaptive"` (`ShellNavLayout`): desktop from 1025 px (the column or the rail, remembered), tablet from
    768 to 1024 px (the rail always; its control and the shortcut open the whole menu as a panel over the page, the
    focus returns to the rail's control), phone up to 767 px (no sidebar); no menu button from 768 px. Breakpoints
    `SHELL_PHONE_QUERY`, `SHELL_TABLET_QUERY`, `SHELL_TABLET_UP_QUERY`, `SHELL_ADAPTIVE_DESKTOP_QUERY`,
    `useShellMediaQuery`; `ShellSidebar` `layout`, `rail`, `toggleControls`, `ref`.
  - `collapseShortcut` takes a list (`ShellShortcuts`, `shellShortcutList`): each works, the first is shown,
    `aria-keyshortcuts` names all. The adaptive layout defaults to `ADAPTIVE_SHELL_SHORTCUTS` (`[` and ⌘B / Ctrl+B).
  - `defaultSidebarCollapsed`: the state while the browser has stored no choice (`useSidebarCollapsed`
    `defaultCollapsed`).
  - `navDepth`: the menus draw that many levels (`limitNavigationDepth`, `menuActiveOf`, `ShellMenuActive`); a deeper
    page keeps its drawn entry current with `aria-current="true"`; exactly one visible row is filled (a group closed by
    hand holding the current page).
  - `navArrowKeys` (default on with the adaptive layout): ↓ ↑ Home End, → opens or enters a group, ← closes or leaves it
    (`moveShellNavFocus`, `shellNavKeyAction`; `arrowKeys` / `oneFilledRow` on `ShellNavDisplayProvider`).
  - `look="design-language"` (`ShellLook`): the design language's role defaults on the shell's root and `<body>`
    (cards, rows, active row, counters, guide line, page ground `--page-ground`).
- **The phone's bottom bar and menu sheet** (`./shell`): `bottomBar` draws a fixed, click-through bar below 768 px with
  a "Menu" pill at the bottom right (`ShellBottomBar`, `ShellMenuPill`; count slot `bottomBarMenuCount` /
  `bottomBarMenuCountLabel`, `bottomBarMenuLabel`, `bottomBarClassName`, `menuPillClassName`); the menu opens as a
  bottom sheet. `mobileMenuLevels` shows it one level at a time with the host's own levels (`mobileMenuHostLevels`,
  `ShellMenuSheetLevels`, `ShellMenuSheetHostLevel`, `ShellMenuSheetLevelControls`, `ShellMenuSheetLevel`,
  `shellMenuSheetStartLevel`; `levels` / `hostLevels` on `ShellMobileMenu`).
- **The bottom bar contract**, public and exported from `./shell` (README › Bottom bar contract): `body[data-ddd-bottom-bar]`
  `rest` | `composer` | `other` (`BOTTOM_BAR_ATTRIBUTE`, `BOTTOM_BAR_STATES`, `BottomBarState`), the properties
  `--ddd-bottom-bar-menu-width`, `--ddd-content-inset-left`, `--ddd-keyboard-inset`, `--ddd-bottom-bar-lift`,
  `--ddd-composer-band-height` (`BOTTOM_BAR_CSS_VARIABLES`; written by the composer, kept free at the end of the
  content frame in every layout), `other` also while the menu sheet is open, the hiding class `agent-modal-open` (`BOTTOM_BAR_HIDING_BODY_CLASS`), and
  `setBottomBarComposerFocused` (with `isBottomBarComposerFocused`, `BOTTOM_BAR_COMPOSER_FOCUS_EVENT`) for a composer
  band such as the one of `@mgamadeus/ddd-agents`.
- New texts: `Menu` (context `menu-button`), `Back` (context `menu-sheet`), `Overview` (context `menu-sheet`) and
  `{count, plural, one {# item waiting} other {# items waiting}}`. Host steps: re-run the text export (until translated
  they show in English).
- `tokens.json`: the optional properties `--page-ground`, `--ddd-bottom-bar-lift`, `--ddd-keyboard-inset`,
  `--ddd-bottom-bar-menu-width`, `--ddd-content-inset-left`, `--ddd-composer-band-height` and the data attributes the
  new CSS reads.
- Host steps: README › Shell and navigation › Host adoption of the adaptive shell (options, the composer band of
  `@mgamadeus/ddd-agents`, texts; no peer range changes).

### Changed

- `ShellNavLink` takes `aria-current="true"` as well (a sub-page of the entry); `PageLinkProps` is unchanged, the value
  reaches the host's link as a plain prop.

## 0.16.1

### Fixed

- **The upload tray follows the scan state of the uploaded file** (`./files`). A finished upload's line said "being
  checked" for good, also after the file's row showed it released. It now reads the file as the list shows it (the
  adapter's list polling, no polling of its own) and says released, blocked or check failed (new texts `released`,
  `blocked`, `check failed`, context `upload-status`; the icon turns red for blocked and failed). New: `UploadTray`
  prop `currentFileOf`, `useUploadedFileViews`, `uploadedFileScanStateOf`, `mergeUploadedFileViews`. Host steps:
  re-run the text export for the three new texts (until translated they show in English); a host that mounts
  `UploadTray` on its own passes `currentFileOf` to get the same. A scan state the package does not know reads as being checked, never as released (added by the knowledge
  pass).

## 0.16.0

### Added

- **Side menu override points** (`./shell`). All optional; a host that sets none renders as before (the server HTML of
  the shell is the same apart from the generated `useId` values, which a byte-for-byte HTML snapshot of a host sees).
  - `collapseShortcut` also takes a combination with the platform's command key: `{ key: 'b', mod: true }` is ⌘B on
    Apple systems and Ctrl+B elsewhere (`shift`, `alt` optional; a letter matches in either case, and by its physical
    key when the layout types no Latin letter or digit: ⌥ on Apple systems, a Cyrillic layout; Ctrl+X on Dvorak stays
    Cut). The collapse row shows it as key caps (⌘ B / Ctrl B; Ctrl in the server HTML, ⌘ on Apple systems right after
    hydration) and in `aria-keyshortcuts` (`Meta+B` / `Control+B`). The single-key form (`'['`, the default) works and
    renders as before; neither form fires while typing (inputs, textareas, selects, editable regions) or in an open
    dialog or menu. `useShellShortcut` and `ShellSidebar shortcut` take the same values.
  - `sidebarToggleClassName` (the collapse row's button) and `sidebarToggleLabels` (`{ collapse, expand }`, type
    `SidebarToggleLabels`; default the text keys `Collapse sidebar` / `Expand sidebar`); `toggleClassName` /
    `toggleLabels` on `ShellSidebar`.
  - `railTooltipClassName` (a rail icon's tooltip).
  - `railFlyoutHeadingClassName` (every group heading in a rail flyout, as text or as link) and
    `railFlyoutHeadingSeparator` (`false`: no rule under the heading) with `railFlyoutHeadingSeparatorClassName`.
  - `navGroupCaretClassName` (a group's caret in the list; `groupCaretClassName` on `ShellNavDisplayProvider`).
  - New exports: `createShellShortcutHandler`, `matchesShellShortcut`, `shellShortcutKeyCaps`, `shellShortcutAriaKeys`,
    `isApplePlatformName`, `detectApplePlatform`, `useApplePlatform`; types `ShellShortcut`, `ShellShortcutCombination`,
    `ShellShortcutKeyEvent`, `ShellShortcutModifierLabels`, `ShellShortcutHandlerOptions`, `SidebarToggleLabels`.
  - **Phone menu as a bottom sheet**: `mobileMenuSide: 'start' | 'bottom'` (default
    `'start'`, the drawer as before). `'bottom'` opens the navigation as a bottom sheet over the scrim with a drag handle
    (a drag down closes it), at most 85 % high, padded by the safe-area insets; Escape, the scrim, the close button and
    a followed link close it, the focus stays inside and returns to the trigger. `mobileMenuHandleClassName` styles
    the handle (`side`, `handleClassName`, `returnFocusRef` on `ShellMobileMenu`).
  - `mobileMenuButton`: the host's own trigger of the phone menu instead of the top bar's button, rendered at the
    frame's root (e.g. in a fixed bottom bar): a button element, or a function of `{ open, toggle, triggerProps }`.
    Without it the top bar's menu button stays. Types `ShellMobileMenuSide`, `ShellMobileMenuButton`,
    `ShellMenuButtonRenderProps`, `ShellMenuTriggerProps`.
  - Three new text keys for the key caps outside Apple systems: `Ctrl__keyboard`, `Shift__keyboard`, `Alt__keyboard`.
    Host step: only for a combination shortcut, re-run the text export and translate them (German keyboards say Strg).

### Fixed

- **Phone menu: no slide with reduced motion, and `aria-modal`** (`./shell`). The drawer and the bottom sheet no longer
  slide in or out under `prefers-reduced-motion: reduce` (the scrim still fades); the menu's dialog carries
  `aria-modal="true"`.
- **Phone menu: the focus returns to the menu button after closing** (`./shell`). The drawer's documentation promised
  it, but the focus fell back to the page body (Radix's modal content focuses its own trigger, which the shell does not
  use). `AppShell` now hands its menu button (or the host's `mobileMenuButton`) to the menu as `returnFocusRef`;
  `ShellMenuButton` takes a `ref`. A `ShellMobileMenu` used alone passes `returnFocusRef` for the same.

## 0.15.3

### Added

- **`ShaderBackground`: a third and a fourth blob** (`./shell-background`). Two new optional colour variables,
  `--shell-background-blob-3` and `--shell-background-blob-4` (no fallback role), and the props `blob3Opacity` (default
  0.5) and `blob4Opacity` (default 0.4), the same as `blob1Opacity` / `blob2Opacity` (also on `ShaderLook`). Each extra
  blob has its own orbit and warp and is drawn only while its variable holds a colour (a value that is no colour, `none`
  or `transparent` draws no blob; blobs 1 and 2 read their variables as before); a host that sets neither sees exactly
  the cloud of 0.15.2 (the shader skips both blocks, the uniforms of blobs 1 and 2 are unchanged, checked against the
  shader source and the uniform values of 0.15.2). `tint` keeps blobs 3 and 4. A host's own no-WebGL picture can read
  the same four variables, so both show the same colours. `ShaderPalette.blobs` takes an optional third and fourth
  colour (`null`: not drawn); new export `shaderPaletteOf(base, blob1, blob2, blob3?, blob4?)`. `tokens.json` lists the
  two variables. Nothing to change for a host.

## 0.15.2

### Fixed

- **Folder delete dialog: the number of subfolders stays English** (`./files`). The text manifest generator read a
  call's options object only up to its first `}`, so a `t()` inside the replacements of another `t()` was swallowed
  and never reached `i18n-keys.json`: `{count, plural, one {# subfolder} other {# subfolders}}` (folder delete dialog),
  `{count, plural, one {# link} other {# links}}` (move into another area) and `an unknown size` (schema diff screen).
  The generator now reads the options with balanced braces (nested calls are keys of their own, only each call's
  top-level `context:` counts) and skips comments and regular expression literals: a quote or brace in a comment
  inside an options object (`{ // the user's name` …) no longer loses the call's `context:`, and a call in a comment is
  no key (`Save changes`, from a doc comment, is gone from the manifest). `--check` (with check-package rule 12, which
  now reports it as "unread text call", not "stale") fails on every text call it cannot read: a template literal with a
  placeholder, a text inside a computed first argument (`t(flag ? 'Yes' : 'No')`) and an options object that does not
  close. That gate is a package build step: the shipped files pass it, so a host's `ddd-admin-ui-i18n-manifest
  --check` on the installed package is unaffected. Host step: re-run the text export after the update to pick up the
  seven new keys (these three and the four below) and translate them; `Its %files% move to the trash; the folder is
  removed.` and `Save changes` are no longer in the manifest.
- **Folder delete dialog: no false "0 files"** (`./files`). The dialog summed `FolderView.fileCount` over the folder's
  subtree and read a missing count as 0, so a backend without `fileCount` (or a tree loaded before the count) showed
  "0 files", or "The empty folder is removed." for a folder with files. A missing count is now unknown: the dialog
  reads `entryCount` less the folders inside where `fileCount` is absent, and names no number while any folder of the
  subtree has no count ("The files in this folder … move to the trash"). New optional adapter action
  `countFolderContents(folderId)` → `FolderContentCount { fileCount, folderCount }` (whole subtree): when present the
  dialog asks it first (falling back to the tree on a failure or after 4 s). Optional; an adapter needs no change.
  One folder delete runs at a time (a second click while the dialog counts or asks is ignored), and a manager left
  during the count opens no dialog. New texts (folder delete dialog): three sentences for an unknown file count and for
  subfolders without files, and an ICU plural for a folder with files and no subfolders (`Its 1 file moves …` /
  `Its 2 files move …`), which replaces `Its %files% move to the trash; the folder is removed.`

## 0.15.1

- **Fixed: "Upload folder" in the area head** (`./files`). With `areaHead` the manager's head had "New folder" and
  "Upload files" but no "Upload folder" and no folder picker; it now has both, in the page and the embedded variant.
  Every layout draws its upload actions from one list (`fileUploadActions.ts`, internal): the page actions, the area
  head and the area head's empty folder ("Upload folder" beside "Upload files"). The rules are the same everywhere:
  "Upload folder" is not offered in a link tab or a filtered list; it is shown but off without an upload here (as
  "Upload files"; in the area head with the head's reason) and in a folder at the deepest level `maxFolderDepth`
  allows, where every picked folder would be refused. Visible change without `areaHead` (the page actions): "Upload
  folder" used to be hidden while uploads are off (writes switched off, area off) and is now greyed out beside "Upload
  files"; at `maxFolderDepth` it used to open the picker and refuse the folder afterwards, it is now greyed out. Paste
  and folder drop already reached the head mode (one list region). No new texts, nothing changes for an adapter.

## 0.15.0

- **Added: files from the device by paste, dropped and picked folders** (`./files`). `FileManager` takes files pasted
  with ⌘ / Ctrl+V (focus not in a text field or a dialog; a copy out of an office program or a web page stays text),
  reads a dropped folder with all its subfolders and has an "Upload folder" action (`webkitdirectory`): it creates the
  same folders in the open folder through the adapter's `createFolder` (an existing folder of that name in the same
  place takes the files), then queues each folder's files. A pasted folder (the browser hands over its name only) gets
  a note: every file without a type is probed by reading its first byte, a failed read marks a folder (a folder's size
  says nothing on APFS). Folders are refused in a link tab, in a filtered list and beyond `maxFolderDepth`; the refusal
  is decided before anything is queued, the files handed over loose still go up and one note says the folders did not.
  A folder that cannot be created is named by its path, "it and its subfolders" when it has some. The paste stays out
  while the focus is in a dialog, an alert dialog or a menu over the manager (one selector with the manager's keys). A
  system file after the limit does not mark the intake as cut. New pure helpers for every
  host that takes files (`fileIntake.ts`, exported from `./files`): `readTransferredFiles`, `readPickedFiles`,
  `isPasteOfFiles`, `transferCarriesFiles`, `intakeFolderPaths`, `intakeFilesByFolder`, `intakeFolderDepth`,
  `intakeFolderKey`, `intakeTopFolderNames`, `FILE_INTAKE_MAX_FILES` (1000), `FILE_INTAKE_IGNORED_NAMES`. Eleven new
  texts (hints in `i18n/hints.json`). Nothing changes for an adapter: folders use `createFolder`, uploads `upload`.

## 0.14.1

- **Fixed:** a mounted `FileManager` that gets an adapter of another kind (other hooks) no longer breaks React's hook
  order ("change in the order of Hooks"). New optional `FileManagerAdapter.kind`: the manager keys its body by it, so a
  switch of kind mounts a fresh body and a switch within a kind keeps the mounted one (selection, upload tray, dialogs).
  Adapters without a kind count as one kind: unchanged for hosts that do not set it.

## 0.14.0

**Added:**

- **Files: the upload asks on a taken name before any byte is sent** (`./files`). With `actions.checkUploadNames` the
  queue checks the names per folder (chunks of `UPLOAD_NAME_CHECK_LIMIT`), and `UploadConflictDialog` asks per
  conflict "New version" (only where the adapter says `canAddVersion`) / "Keep both" / "Skip", with "apply to all" when
  several conflict; pure helpers in `uploadConflicts.ts`. New queue statuses `checking` and `skipped`.
- **Files: one trash over every area** (`./files`). Capability `trash.useTrashOverview` with
  `actions.restoreTrashEntries` (and `purgeTrashEntries`): the Trash shows `FileTrashOverview` (original location as
  area · folder path, a link while the folder exists; deleted on / by; size; an area filter preset to the open area,
  the title then "Trash · <area>"; restore to the original place or the area's root with a message that says so;
  delete for good with a confirmation; "Empty" per area, only the areas the reader may empty, named in the
  confirmation; more entries load page by page, `hasMore` / `loadMore`). With an overview the navigator's Trash row
  is always there: without an open area, and in an area marked `FileAreaRefView.trashExcluded` (a connected drive),
  it opens the trash without an area, filter "All areas". Pure helpers in `fileTrash.ts`.
- **Files: delete single older versions** (`./files`). `actions.trashVersion` and `FileVersionView.canTrash` /
  `trashRefusal`: the versions card offers "Delete version" (to the trash) where the version says `canTrash`; the
  current version explains why it cannot be deleted on its own. Activity labels `VERSION_TRASHED`, `VERSION_PURGED`.

**Fixed:**

- **Files: the upload tray and the selection bar stay above floating bottom chrome** (token `--floating-foot-inset`,
  host-set for e.g. an assistant bar); error texts wrap instead of being cut.
- **Files: table rows are square** (`TABLE_ROW_CLASS`, `TABLE_RUN_CLASS`): hover and selection without rounded corners,
  a run of selected rows is one surface. The compact list and the tiles keep their shapes.

## 0.13.2

**Added:**

- **Files: a navigator group with its own area** (`./files`). `FileAreaGroupView.areaKey` names one of the areas as the
  group's own: the group's row opens it like an area row (active state, drop target), its other areas are listed
  below, and the chevron (a separate button, "Expand / Collapse %name%") is drawn only when there are any.
  `accessIconKind` + `accessLabel` draw a small icon after the label (e.g. `shared`: partners see it). The tree entry
  carries `ownArea`; `isCollapsible` is false for an own-area group without other areas; `visibleAreasOfTree` lists
  the own area always; the filter also matches the own area's name. Groups without `areaKey` are unchanged.

## 0.13.1

**Fixed:**

- **Files: the area head keeps its title readable in a narrow column** (`./files`). `FileAreaHeader` gives the title
  (and the facts line) 16rem before the main actions (and the area's small actions) share its row; narrower, the actions
  wrap below instead of squeezing the title to nothing (a phone at 390 px drew the buttons over it), and the title
  stays one line with an ellipsis. Showcase: a `FileAreaHeader` sample at full width and in a narrow column.
- **Files: an area's group label no longer repeats its name** (`./files`). New pure helper
  `fileAreaGroupLabelBesideNameOf(area)` answers the group label to show beside the name, or `null` when it only
  repeats the name (trimmed, case ignored), so a picker reads "Library", never "Library · Library". The area select of
  `MoveDialog` uses it (the comparison was exact before, so "Library" / "library" still repeated); a host's own place
  picker that draws `name · groupLabel` should use it too.

## 0.13.0

- **Files: skipped entries of every write are named** (`./files`). `moveFiles`, `trashFiles`, `restoreFiles`,
  `purgeFiles` and `emptyTrash` may answer a `FileEntriesResult` (new guard `isFileEntriesResult`); the manager then
  counts what was done and names the skipped entries with their reason, as for `moveEntries` / `trashEntries`.

- **Files: search and filters of an open folder can cover its subtree** (`./files`, board DS-15 / DS-16). An
  adapter with `filters.subtree` gets `folderId` plus `FileListQuery.recursive` while a search or filter is on (the
  type numbers too) instead of the whole area; the breadcrumb then says "Search results in “<folder>”". Without the
  flag nothing changes.

- **Files: "Copy to …" into other areas** (`./files`, board DS-18). New capability `copyAcrossAreas.useCopyTargetAreas`
  (`FileCopyAcrossAreasCapability`) gives the copy dialog its own target areas (absent: the move targets, else the
  open area); `FileEntriesResult.notice` is shown after a bulk result; the copy dialog has its own sentence
  ("Pick the area and the folder to copy to."); an area option no longer repeats a group label equal to its name.

- **Files: the navigator's rows as the main menu's** (`./files`, board DS-11). `FolderTree`'s
  navigator takes the shell's `NAV_ROW_CLASS` / `NAV_ROW_ACTIVE_CLASS` (36 px pill, 12 px inset, 18 px icon, 14 px text,
  `--nav-row-radius`): every first-level icon, the search icon and the section headings share one left edge (the card's
  inset is 8 px); no disclosure slot before the icon any more, the open / close chevron sits at the end of the row (count
  left of it), also on a connection's account row, which now opens and closes (`FileAreaTreeEntry.isCollapsible` is true
  for connections; they start open); each level indents 16 px. `FILE_NAVIGATOR_ROW_CLASS` and
  `FILE_NAVIGATOR_ICON_CLASS` for a host's own rows (`footer`, `bottom`).
- **Files: why a list failed** (`./files`, board DS-22). `FileListState.failure` (`FileListFailure`: `unavailable`,
  `folderMissing`, `noAccess` with translated title and text) replaces the general error state: Try again, Check again,
  "Back to “%name%”" (the area's root).
- **Files: numbers in the type menu** (`./files`, board DS-16). `FileFiltersCapability.useTypeCounts` (asked only
  while the menu is open, with the list's query without the type fields and the order), `FileTypeCountsView`, pure
  `fileTypeCountsOf` (a count per family + the folders → a number per choice). Each choice shows its number; a choice
  with 0 is dimmed and stays choosable. `FileListToolbarProps.types.counts` / `.onOpenChange`.

- **Files: the area head, toolbar, states and settings of board DS-10, 12, 16, 21, 22, 23** (`./files`).
  `FileManagerProps.areaHead` (a `FileAreaHeadView` per open area: tile, eyebrow, title, chips, facts, actions, pill
  crumbs with a copy-path icon, a usage meter or a live line, a write lock): with it the manager drops the page frame
  and the white title row; without it nothing changes. Blocks `FileAreaHeader`, `FileAreaTile` (48 px, tones),
  `FileListToolbar` (one search field with Here / Everywhere, the type menu of several kinds, the Filter pill with its
  popover and counter, the column button, the view switch), `FileFilterChips` with "Reset all", `FileStateNotice` /
  `FileListLoading` (loading, error, nothing found, empty with upload, empty and read-only, empty trash),
  `FileAreaSettingsDialog` (title editable or locked with a reason and a link, facts). `QuotaPill variant="meter"`,
  `FileBreadcrumbs variant="pills"` (`leadingIcon`, `onCopyPath`). Pure `fileAreaUsageMeterOf`, `fileFilterChipsOf`,
  `clearedFileFilterValuesOf`, `fileListStateOf`, `defaultFileAreaTileToneOf`, `FILE_TYPE_FILTER_LABELS`,
  `MAX_FILE_AREA_TITLE_LENGTH`. The uploaders of the "Uploaded by" filter load once the filter popover opened (or a
  chip names one). The list card of a head-mode manager is as tall as its rows; tiles lie on the page ground.
- **Files: ZIP and bulk results.** Optional adapter action `downloadEntries(FileEntriesInput) → FileArchiveView`
  (one archive of files and folders; the manager opens `downloadUrl` and names `skipped`); `moveEntries` /
  `trashEntries` may answer a `FileEntriesResult` (`doneCount`, `skipped: FileSkippedEntry[]`), the manager names the
  skipped entries. `FileManagerProps.preferencesStorageKey` replaces the earlier `preferencesId` (the files entry may
  not import the provider). Optional role `--file-selection-bar-offset` lifts the floating selection bar above a host's
  own bottom dock. The search results' folder column is at most 160 px wide and cut at the end; the list keys accept
  a key event sent to the document itself. A filter the open area does not offer (a URL kept from another area, e.g. a
  type in a connected drive) neither counts as active nor shows a chip.
- **Files: menu entries of board DS-18.** "Details" (⌘I / Ctrl+I) in a file's menu opens its drawer; "Upload files
  here" in a folder's menu uploads into that folder; "Copy to …" in the menus of files and selections (with folders)
  when the adapter offers the new optional action `copyEntries(FileEntriesCopyInput) → FileEntriesResult`
  (`targetAreaKey` for another area); `MoveDialog mode="copy"` (its own folder is a target, "Copy here").
  The table's select-all checkbox shows its check / minus again (the rule hiding the sort arrow of unsorted headers
  hid it too).
- **Files: the list surfaces of board DS-13 … DS-25** (`./files`). Table: 44 px rows, 40 px header in sentence
  case, the arrow only on the sorted column, a click on a header sorts (second click reverses), columns Name, Size,
  Changed, Created, Kind, Extension, Status, Uploaded by chosen per view (`FileColumnsButton`, `FileColumnMenuAtPoint`,
  right click on the header; `DEFAULT_FILE_LIST_COLUMNS`, `FILE_LIST_COLUMN_LABELS`, `fileListColumnOrderOf`,
  `visibleFileListColumnsOf(…, order)`); names shortened in the middle (`FileNameText`, `fileNamePartsOf`); "Today,
  09:12" dates (`fileDateTimeLabelOf`, `fileDateLabelOf`, `FileDateText`); first names with the full name as tooltip
  (`FilePersonText`, `personShortNameOf`). Compact list: the chosen columns, sortable header, 12 px triangle, 18 px
  per level, "⋯" on hover and selection, Esc clears. Tiles: folder tile 64 px, file tile with a 132 px preview on the
  warm surface and the kind in its corner (`FolderCard` / `FileCard` `onSelectClick`, `selected`, `onOpenMenu`;
  `FileCard.kindLabel`). Selection as in the Finder in every view (click, ⌘ / Ctrl, Shift, ⌘ / Ctrl+A, Esc; double
  click opens; `nextFileSelection`), one surface per run of selected rows (`fileSelectionRunsOf`; new optional roles
  `--file-selection` / `--file-selection-strong`), the floating `FileSelectionBar`. Context menus: 288 px, rows 34,
  a head with icon and name or what the selection holds (`FileMenuHead`, `fileSelectionSummaryOf`), shortcuts
  (`fileMenuShortcutText`, `isFileShortcut`: ↵, F2, ⌥⌘C, ⌘⌫ — the manager answers them), "Download as ZIP" through
  `downloadEntries` (skipped entries named), "Download as PDF" (`PDF_RENDITION`), export targets with the skipped
  files and `FileExportTarget.acceptHint`. Icon sizes `tile` 30, `corner` 26, `head` 40, `preview` 56; the font kind
  (ttf, otf, woff, woff2: "Aa"). `EntityListTable` / `EntityListBody`: `onRowClick`, `rowActivation`,
  `onHeaderContextMenu`; `EntityListBody.renderGridItems`.

- **Files: the navigator as a card** (`./files`, board DS-11). 34 px pill rows, 18 px per level, a disclosure
  triangle, the active area as the `nav-active` pill; no folder tree under the areas any more. Sections with a count
  and a "N more" row (`FileAreaSectionView.showCount` / `visibleLimit` / `moreLabel`); groups with a mark, an own icon
  node, no count (`FileAreaGroupView.mark` / `iconNode` / `showCount`); dimmed test rows with a badge
  (`dimmed` / `badge`, `FileAreaRefView.depth`); a foot below a line (`FolderTreeNavigator.bottom`) and
  `showOverviewEntry: false`. Icon kinds `teamDrive`, `team`, `internal`, `shared`, `inbox`, `test`. Pure
  `shownEntriesOfSection`, `fileAreaMarkOf`; `FileAreaTreeSection` gains `moreEntries`, `isMoreOpen`, `moreLabel`,
  `trailingEntries`, `count`.
- **Switch roles** (`tokens.json`, `theme.css`): optional `--switch-on` / `--switch-on-foreground` for the on-track and
  on-thumb of `Switch` (default the check roles, so nothing changes unless a host sets them).
- **Files: Finder-like lists** (`./files`). A third view `compact` (`FileManagerView`, `?view=compact`,
  `FileCompactList`: 30 px rows, Name | Size | Changed | Kind, folders open in place, keyboard, Cmd/Ctrl-click,
  Shift ranges, Cmd/Ctrl+A); one icon set `FileTypeIcon` (folded sheet with a coloured band: PDF, W, X, P, MD, PY …;
  sizes `xs`…`lg`; `FileFamilyIcon` draws it); Finder kinds `fileKindOf` / `fileKindLabelOf` ("PDF document",
  "Python script", context `file-kind`); a folder's size is its entry count or "—" (`folderSizeLabel`), never "Folder".
- **Files: context menus** on files, selections, folders, places of the navigator and the list's empty space
  (right-click, ContextMenu key, Shift+F10): `FileMenuAtPoint`, `FileMenuItems`, `EntriesMenuItems`,
  `FolderMenuItems`, `AreaMenuItems`, `BackgroundMenuItems`, `contextMenuHandlersOf`; host entries per place
  `FileManagerProps.areaMenuActions`.
- **Files: selections with folders.** Folders are selectable (`folder:<id>`, `compactFolderKey`); a mixed selection
  offers what fits every entry (download of its files, move, delete) through the new optional adapter actions
  `moveEntries` / `trashEntries` (`FileEntriesInput`, `FileEntriesMoveInput`; without them files and folders go one by one).
- **Files: sort, filters, columns, remembered choices.** `FileListOrder` gains `updated`, `kind`, `extension`, `status`,
  `uploader`; the URL `order` holds `key:direction` (a bare key still reads); folders follow the list's sort
  (`sortFoldersForList`, natural names `compareFileNames`). `FileListQuery` gains `families`, `typeFilters`,
  `updatedFrom` / `updatedTo`, `uploadedBy`; `FileFiltersCapability` gains `types`, `updated`, `uploadedBy`,
  `useUploaders` (`FileUploadersQuery`, `FileUploaderView`). URL keys `types`, `by`, `ufrom`, `uto`. The view, the sort
  and the columns per view are remembered (`FileManagerProps.preferencesStorageKey`, default `ddd-admin-ui.file-manager.files`, a host
  builds it with `storageKey('file-manager', <id>)`; `useFileListPreferences`); `?view=` wins for a visit. Family `CODE` (label "Code").
- **Files: transfers.** `FileExportTarget.countLabel` (an ICU plural: "Copy 4 pictures to the media library") for a
  selection the target takes only part of; the rest is skipped and named after the copy (`exportActionLabelOf`).
  `acceptsFilesOfPolicy(FileTypePolicy)` builds an `accepts` rule from a target's type policy.
- **Files: navigator.** `FileAreaGroupView.startsCollapsed` / `tooltip`, `FileAreaRefView.tooltip` / `leadingCrumbs`
  (the folder bar starts with them: "World › Internal › …"), icon kinds `sharedFolder`, `myDrive`; the "Copy of …"
  origin is a quiet icon with a tooltip (`FileOriginMark`); the status column shows only deviations (being checked,
  blocked, failed).

## 0.12.0

- **Controls: one look, chosen by the context** (`components.css`, `theme.css`, `tokens.json`, `./primitives`,
  `./list`, `./glass`, `./page`). New optional roles: `--control-glass` / `-hover`, `--control-blur`, `--control-bg` /
  `-hover` / `-focus`, `--control-shadow` / `-hover` / `-field` / `-selected`, `--control-edge` / `-hover`,
  `--control-invalid-bg`, colours `control-selected` / `-foreground`, `counter` / `-foreground`, `control-check` /
  `-foreground` / `-edge`, shapes `--control-radius`, `--control-radius-multiline`, `--control-padding-x`,
  `--control-height`, `--control-height-lg`, `--control-bar-height`, `--control-focus-gap`, `--control-hover-raise`,
  `--dialog-radius`. On the page ground a control reads the glass roles; inside `.surface` (cards), dialogs, sheets,
  popovers, menus, select lists and the sticky glass bars it lies flat (`--control-bg`, no shadow, no lift) —
  `components.css` sets the context, a host marks its own containers `data-control-surface="flat"` (or `"glass"`).
  Utilities `control-field`, `control-field-hover`, `control-field-open`, `control-field-focus`,
  `control-field-invalid`, `control-bar`, `control-bar-hover`, `control-button`, `control-button-hover`,
  `control-button-danger`, `control-pressed`, `control-chip`, `control-chip-hover`, `control-rail`,
  `control-selected-lift`. Every role is optional: unset, fields, buttons, the search, bar menus and the list toolbar's
  glass draw as in 0.11 (the toolbar's glass rule became the toolbar's control context; `--glass-control-shadow` is
  optional now).
- **Heights S / M / L and the hairline** (`components.css`, `tokens.json`, `./primitives`, `./list`). New
  `--control-height-sm` (default 2rem): `Button` `sm` / `icon-sm`, `SelectTrigger size="sm"`, `Combobox` and
  `MultiSelect` `size="sm"` read it. `SelectTrigger` sets its height as a plain class (no `data-[size]` variant), so a
  caller's `h-*` wins; `FilterSelect` and the searchable filter `Combobox` no longer pass `size="sm"`: like every other
  filter field they take `--control-bar-height` (`FILTER_CONTROL_CLASS`); `FilterField` labels have a whole-pixel line height, so filter rows sit on whole pixels.
  New optional roles `--control-hairline` / `--control-hairline-hover`: a 1 px inset line on glass controls (fields,
  bar controls, buttons, chips, tracks) composed into the shadow; none in flat contexts, none while focused.
- **Table header on a flowing list page** (`./list`). A content-sized table (no column tracks) kept its header
  `top: var(--nav-h)` inside its own horizontal scroller, which never scrolls vertically: the header sat 84 px below the
  table top and rows showed above it. Now its header follows the page scroll (moved down inside the table, never past
  the last row; the scroller stays for wide tables); both header kinds carry `data-list-header-stuck` while held below
  the chrome and then cast `--list-header-stuck-shadow` under the rule.
- **Extra views on the page ground** (`./list`). `EntityListBody extraViewOnGround`: a `renderExtraView` view (cards,
  widgets) stands on the page background like the card grid, without the white table card around it.
- **Buttons** (`./primitives`). New `secondary` (the control button of the context; `outline` is its alias), `cta`
  (alias of `default`), `danger` (red text on the secondary surface; `destructive-outline` draws the same), `danger-solid`
  (alias of `destructive-solid`). Hover lifts by `--control-hover-raise` on the page ground, pressed lies flat. Sizes:
  `default` / `icon` are `--control-height`, `lg` / `icon-lg` `--control-height-lg` (defaults 36 / 40 px as before).
- **Fields** (`./primitives`, `./list`, `./markdown`, `./files`). Input, Textarea, Select, Combobox, MultiSelect, the
  markdown frame, the file text editor and `Button variant="field"` share `control-field`: `--control-radius` (single
  line) or `--control-radius-multiline`, `--control-padding-x`, `--control-height`; focused they turn solid
  (`--control-bg-focus`) with the ring `--control-focus-gap` away; `aria-invalid` keeps the danger edge on
  `--control-invalid-bg`. New `FIELD_MULTILINE_RADIUS_CLASS`, `FIELD_OPEN_CLASS`, `FIELD_SIZE_CLASS`. `SelectTrigger
  variant` and `Combobox shape` stay; with the pill roles both shapes look the same.
- **Toolbar** (`./list`). The Filters toggle is `secondary` closed and `ink` open (never the CTA); `FilterCountBadge` is
  the counter (`--counter`, default the action fill) and no longer inverts (`inverted`, `badgeInvertWhenOpen`
  deprecated, ignored); Clear filters is a ghost button; search, Filters, Clear, the view switch and the filter
  controls are `--control-bar-height` high (default 32 px), 13 px semibold; a date range bound is `sm:w-40`.
- **One chip, one counter, one active state** (look change for every host). `ChipToggleGroup` and `GlassPill`
  (`QuickFilterPills`) are one chip: idle `control-chip` with muted text (no edge), picked / active the selected fill
  (`control-selected`, default `--segment-active`) — no longer the primary tint with a primary edge nor the floating white
  pill. Counts of tabs, segments (default tone), active pills, the Filters toggle and the navigation badges are the
  counter. `EntityTabs`, `SegmentedControl` (default tone) and `EntityListViewToggle` draw their track as `control-rail`
  and the active option with `control-selected-lift` (default the card shadow as before). The language tabs of
  translatable fields are pills with the selected fill for the open tab.
- **Check controls** (`./primitives`). `Checkbox` 18 px, 6 px corner, a 1.5 px `control-check-edge` (default `--foreground` at 50 %, ≥ 3 : 1 on
  card and page; before the edge was `--input`), checked
  `control-check` (default the action fill as before); `Switch` on `control-check`, off on `control-check-edge`; one
  focus ring with a 2 px offset. New `RadioGroup` / `RadioGroupItem`. MultiSelect's row boxes and the selection marks of
  the media and file pickers use the check roles.
- **Shapes** (`./list`, `./page`, `./primitives`). `Tag` is a pill in the tint with muted text (default tone);
  `EditableCard`'s edit button and the `PageToolbar` menu button are round; `DialogContent` takes `--dialog-radius`.
- **Pages flow in the page scroll** (`./page`, `./files`, `./list`). `PageFrame`, `EntityListPage` and `FileManager` no
  longer take exactly the window's height from `md`: the frame grows with its content and the window scrolls (header
  and filters scroll away, the infinite-scroll tail watches the viewport). New prop `fill` keeps the old full-height
  frame for tools (chat, map, canvas) and marks the root `data-page-fill`; `minHeightClassName` applies only with
  `fill`; `asSpecimen` wins over `fill`. The list card of a flowing `EntityListPage` (`EntityListCard pageScroll`,
  `data-list-page-scroll`) clips its corners without scrolling, and its tables with tracks stick their header below
  the chrome (`stickyHeader` defaults to `page` at `var(--nav-h)` there). Breaking for hosts that relied on the inner
  scroll: pass `fill`.

## 0.11.0

- **A card head for the file viewer** (`./files`). `FileViewer` takes `headerVariant: 'title'`: a large name over one
  facts line, Edit and Download as icon buttons with a tooltip, the host's `actions` after them and a ⋯ menu with the
  version choice and the new `menuActions`; the head never wraps, the name truncates. Default `row` keeps the head of
  before. `FileViewerHeadIconButton` is the icon button with a tooltip for a host's `actions`;
  `fileViewerHeadLayoutOf` says what each look shows.
- **Design-language roles** (`theme.css`, `components.css`, `tokens.json`). Twelve optional colour roles with a fallback
  that keeps today's look: `surface-brand` / `-foreground`, `surface-highlight` / `-foreground`, `surface-warm`,
  `border-warm`, `nav-active` / `-foreground` / `-icon` / `-mark`, `segment-active-foreground`, `brand-foreground`;
  properties `--surface-edge`, `--surface-radius`, `--button-radius`, `--nav-row-radius`, `--list-card-radius`,
  `--font-display`, `--font-display-weight`. Utilities `type-display`, `shape-blob`, `text-title-hero`.
- **One shadowed layer** (`components.css`). A surface inside a surface keeps only `--surface-edge` (a hairline), also
  the cards of a card list inside a card and a nested list table card.
- **Navigation: the current entry as a pill with a mark** (`./shell`). The active row reads `nav-active` and its icon
  `nav-active-icon`; a blob mark (`nav-active-mark`, transparent by default) sits at its end; rows take
  `--nav-row-radius`.
- **Eyebrow and page header look** (`./primitives`, `./page`). `Eyebrow` (small upper-case line with a blob mark).
  `PageHeader` takes `eyebrow`, `variant: 'hero'` (larger title, actions under the description, `tone`, `decoration`,
  `footer`); `DetailHeader` takes `eyebrow` and `align: 'start'` (back button and title left, metadata right).
  `PageHeaderLookProvider` sets the default eyebrow and detail alignment for every header below it; `EntityListPage`,
  `PageFrame`, `FormHeader` and `EntityDetailShell` pass `eyebrow` through. Titles use the display type.
- **Buttons** (`./primitives`). New variants `primary` (alias of `default`), `ink`, `link-underline`,
  `destructive-outline`, `destructive-solid` (`destructive` stays solid); `loading` (spinner over the label, disabled,
  `aria-busy`); the default corner is `--button-radius`; the focus ring has a 2 px offset in the page colour.
- **Badges** (`./primitives`, `./list`). `Badge` variants `brand` and `neutral`; the `brand` status tone reads
  `surface-brand` — status tones stay apart from the brand tones.
- **MetricTile tones** (`./data`). `tone: 'brand' | 'highlight' | 'warm'` draws a flat tinted tile with the caption in
  the surface's text colour and the icon on a card disc; the figure uses the display type.
- **Chapter jump bar** (`./form`). `FormJumpBar variant="chapters"`: pills with numbered blob badges; the active chapter
  is the ink pill. Active segments, tabs and view toggles read `segment-active-foreground`.
- **EmptyState** (`./primitives`). An icon on an organic brand shape, a display title, a text and an action;
  `EntityListEmpty` renders it in its default size.
- **File viewer card head in the design language** (`./files`). `headerVariant: 'title'`: optional `eyebrow`, a 48 px
  type tile (`FileFamilyIcon size="title"`), the name at 24 / 30 px in the display type, the facts line at 12.5 px,
  round tinted 34 px icon buttons (the open menu on `surface-brand`), the preview on a sand stage (`surface-warm`,
  `--surface-radius`).
- docs: the skill covers 0.9.2 and 0.10.0 (file picker, imports and exports, area navigator, overview, search over
  every area, origin and agent path, `hasNoSize`, FileViewer `headerContainer`; reference
  file-areas-navigator-search-origin); `knowledge-check.json`, gate `check --since v0.9.2` green.

## 0.10.0

- **The viewer's head in a host's title row** (`./files`). `FileViewer` takes `headerContainer`: the head (name, facts,
  version, Edit, Download, `actions`) is portalled there, e.g. into a canvas pane's row beside its close button, so
  the two no longer stack.
- **Where a copy came from** (`./files`). `FileView.originLabel` draws a chip on the card and in the list's status
  column (`Copy from Google Drive`); the facts stay in the drawer's `origin` card.
- **A navigator for many areas** (`./files`). `FileManager` takes `navigator` (`FileAreaNavigatorOptions`: `sections`,
  `groups`, `collapseAbove`, `footer`): from `md` the areas are a navigator on the left with a filter field ("Find a
  place …"), sections, groups collapsed above a count (default 8, `FILE_AREA_GROUP_COLLAPSE_ABOVE`) and connection nodes
  (always open, with a second line and a state dot; a connection without areas says so); the open area's folders sit
  under its row, arrow keys move between rows. `renderAreaPicker` is then drawn only below `md`. `FileAreaRefView` gains
  `sectionKey`, `groupKey`, `pinned`, `iconKind`, `detail`, `status` and `statusLabel`; new `FileAreaSectionView`,
  `FileAreaGroupView`, `FileAreaIconKind`, `FileAreaStatus`. The tree as pure data: `buildFileAreaTree`,
  `visibleAreasOfTree`.
- **An overview and an area head** (`./files`). `renderOverview({ onSelectArea })` is the page while the URL names no
  area: the manager opens on it instead of the first area, the navigator gets an "Overview" row, and every area is then
  written to the URL (Back returns to the overview). `renderAreaHeader({ areaKey, area })` draws above the open area's
  file list, right of the tree; `renderAreaLock` (same props) replaces toolbar and list while the area cannot be read
  (an expired connection), tree and header stay.
- **One search over every area** (`./files`). `areaSearch` (`FileAreaSearchOptions`: `scopes`, `useAreaSearch(request)`,
  `contentSearch`) puts "Search in all places" into the page header (`/` focuses it, Escape clears it); while it holds
  words or a filter the main column shows `FileAreaSearchResults`: scope, type, changed range, size, "Also search in the
  file content" (on by default), a summary line, one group per area with its origin, its hits ("Show in its folder",
  download), its own "Load more hits", and what it could not do (still searching, not searched with a host link such as
  "Reconnect", filters it did not apply). URL keys `sq`, `sscope`, `sfamily`, `sfrom`, `sto`, `ssize`, `scontent`. The
  state of a host's search hook as pure logic: `reduceFileAreaSearch`, `summarizeFileAreaSearch`,
  `isFileAreaSearchRequestActive`, `FILE_AREA_SEARCH_SIZES`, `fileAreaSearchRequestOf`.
- **Origin, access and agent path of a file** (`./files`). `FileView` gains `origin` (`FileOriginView`: `facts`, https
  `links`, `note`), `accessLabel`, `accessTone`, `accessNote` and `agentPath`; the details drawer shows a card "Origin"
  with "Your access" and "Path for the agent" (copyable). `safeHttpsLinkOf` keeps only https links.
  `FileView.hasNoSize` (a provider's native document) draws its size as “—” in cards, table, picker and drawer, and the viewer's facts leave it out while no version is shown
  (`fileSizeLabelOf`), never “0 B”.

## 0.9.2

- **A file picker on any file area** (`./files`). `FilePicker` is the browse part of a file manager in a panel: area
  switch (grouped like the manager's), breadcrumbs, search, folders and files as tiles with thumbnails, load more;
  `selection` `single` / `multiple`, `accept(file)` and `acceptHint`, the host's `confirmLabel`, `onConfirm(files,
  areaKey)`, `isConfirming`, `error`. Only released files are pickable (`isFilePickable`); `acceptsImageFiles` takes the
  raster image family (no SVG). `FilePickerDialog` is the same in a dialog (`open`, `onOpenChange`, `title`,
  `description`).
- **Sources of other stores in the media picker** (`./media`). `MediaItemPickerDialog` takes `sources`
  (`MediaPickerSource[]`: `{ key, label, content }`), `activeSource` and `onActiveSourceChange`: a segmented control
  above the library (`MEDIA_LIBRARY_SOURCE_KEY = 'library'`); a source's content replaces search, grid and footer.
  `./media` still imports nothing of `./files`: the host renders a `FilePicker` as the content.
- **Imports into and exports out of a file area** (`./files`). Two capabilities of `FileManagerAdapter`:
  `imports.sources[]` (`FileImportSource`: `key`, `label`, `icon`, `renderDialog(FileImportDialogProps)`) put an
  "Insert" button (a menu for several sources) before "Upload files" where the open folder takes uploads;
  `exports.targets[]` (`FileExportTarget`: `key`, `label`, `icon`, `accepts(file)`, `renderDialog(FileExportDialogProps)`)
  put a row / card action (`FileExportMenu`) and a bulk action per target for released files the target accepts. The
  dialogs are the host's; `onImported` reloads the list, `onExported` clears the selection. Features `imports` and
  `exports`.
- **`FileTransfersProvider`**: the same two capabilities from a React context, merged into the adapter's
  (`withFileTransfers`; the adapter's own win, the capabilities keep their identity when nothing is added). For a
  screen that builds its adapter inside a package (`CloudDriveScreen` of `@mgamadeus/ddd-clouddrive`), so that package
  needs no prop for it. `useFileTransfers`, `filesForExportTarget`, `exportTargetsFor`.

## 0.9.1

- **Fix: an agent's screen read after a filter change shows the filtered list, not the rows before it.** After
  `setFilters` or an `openScreen` of the open list with other filters, the read could still hold the old rows under
  the new `Filters` line (seen in a host: `status=OPEN` set, the answer named other statuses). Three causes, all
  between the URL change and the list's request:
  - `useUrlListState` passed values the URL brought from outside (Back / Forward, a link, the agent's navigator)
    through the typing debounce: for 350 ms the list showed the old rows without a loading state. Such values now
    reach `debounced` in the same render pass (`isListValuesFromUrl`; `useDebouncedValue` takes `isImmediate`). Typed
    values debounce as before. Back and Forward reload the list at once too.
  - The navigator's `open` took the open screen with another query as arrived at once, because its path was there
    before the navigation started. It now waits for the query to change (`hasOpenedScreenArrived`).
  - `AGENT_SCREEN_SETTLE_QUIET_MS` was 300, shorter than the lists' debounce: a change the screen makes itself (a
    pressed "Clear filters") could settle before its request started. It is `LIST_STATE_DEBOUNCE_MS + 150` (500) now.

## 0.9.0

- **A screen filter names the values it takes** (`./agent-ui`, `@mgamadeus/ddd-agents` with filter values).
  `filtersByTargetKey` takes, beside a key, `{ key, values, multiple, hint, tabs }` (`ScreenFilterDeclaration`,
  `ScreenFiltersByTargetKey`; `ScreenTargetFilter` of the contract copy gains the four fields): the stored values of an
  enumeration or a sort, a comma list of them, what a free value is, and the tabs of a record screen whose list the
  filter belongs to. `describeScreenFilters` (the read's `Filters` line) names them:
  `status=OPEN (one of OPEN|SOLVED) · from (date YYYY-MM-DD) · sort (one of id|created, each with :asc or :desc)`.
  The navigator's `currentTarget()` returns the open screen with the filters of its open tab only
  (`matchOpenScreenTarget`, `screenTargetFiltersOfTab`), and `buildScreenTargetHref` sets a filter of a tab with that
  tab only. A filter declared by its key alone behaves as before.

- **Declared actions for an agent that acts on the screen** (`actOnScreen` of `Agent.UI`, `@mgamadeus/ddd-agents` with
  the screen actions). The package's blocks declare what an agent's client may act on, by attribute, never by
  selector: the sort button of every column with a `sortKey` (`data-agent-action="sort"`,
  `data-agent-action-key="<sortKey>"`), table rows and grid cards with a `rowAction` (`data-agent-action="open"`), every
  tab of `EntityTabs` (`data-agent-action="tab"`, key = the tab id), `FilterToggleButton` and `ClearFiltersButton`
  (`press`, effect `view`). A host declares its own buttons with `agentPressProps(key, effect)` (`./agent-ui`,
  `./logic/pure`); the effect defaults to `write`, which the agent's client refuses. **Rows and cards with a
  `rowAction`, sort buttons, `EntityTabs` tabs and the two filter buttons carry new `data-*` attributes** (a host
  snapshot of their markup changes; nothing else does).
- `./agent-ui`: `useAdminUiAgentScreen` returns `actorOptions` (for the agents package's `DomScreenActor`), its
  navigator answers `currentTarget()` and `applyFilters(target, filters)` (changes only the named filter keys of the
  current URL), and `readerOptions.describeFilters` names the open screen's filters and
  their URL values. Pure: `buildScreenFiltersHref`, `describeScreenFilters`. The contract copy gains the two optional
  navigator methods; hosts on an agents package without screen actions are unaffected (the reader ignores the unknown
  option, nobody calls the methods).

## 0.8.2

- Lists in grid view no longer make the page scroll sideways in a window narrower than `lg` (1024 px). The grid pulled
  itself 2rem out of its list card on both sides at every width, while the page inset (`PAGE_INSET_CLASS`) is 1rem
  below `sm` and 1.5rem below `lg`: the grid reached 16 px (8 px from `sm`) past the window's edge. The pull is now the
  page inset of each breakpoint (1rem, 1.5rem from `sm`, 2rem from `lg`); from `lg` nothing changes. A unit test holds
  the stylesheet and `PAGE_INSET_CLASS` together.

## 0.8.1

- `./files`: an SVG is shown as a picture when the server sanitised a copy of it (`FileView.hasSanitizedImage`, kind
  `sanitized-image`, `getDownload` variant `SANITIZED_IMAGE`): an `<img>` with the picture zoom in the drawer and the
  viewer, never the uploaded bytes, never markup, an `<object>` or a frame. An adapter answers `state: 'failed'` when
  it has no sanitised copy to serve; the file then has no preview, as before. `ImagePreview scalable` (a vector
  picture fills its box while fitted, and its zoom counts from that fitted size: 100 % = fitted, a click = 200 %);
  `filePreviewVariantOf`, `filePreviewDispositionOf`, `imageBaseSizeOf`, `fittedImageScaleOf`, `imageZoomBaseOf`. **`FilePreviewKind` gains `sanitized-image`** (a host that switches over the kinds adds it).

## 0.8.0

- `./files`: the preview shows more. Markdown has "Preview" and "Source" (`MarkdownFilePreview`; the markup comes from
  the host's `renderMarkdown`, without it the source alone), source files (JSON, YAML, TypeScript, PHP, SQL, …) are
  coloured by a highlighter the host loads on the first one (`loadCodeHighlighter`, `codeHighlighterFromHighlightJs`;
  the highlighter's output is read as tokens and drawn as text nodes), pictures zoom in steps (`ImagePreview`), MP4 /
  WebM / MOV and MP3 / WAV / OGG … play in the browser's own player (`MediaPreview`). `FilePreviewKind` gains
  `markdown`, `code`, `video`, `audio` (**a `.md` file was `text`, `.json` / `.xml` / `.yaml` were `text`**: now
  `markdown` and `code`); `codeLanguageOfExtension`, `isTextPreviewKind`. `FileManager`, `FileDrawer` and
  `FilePreview` take the loaders `loadCodeHighlighter` and `renderMarkdown` beside `loadPdfJs` (`FilePreviewLoaders`);
  all optional, so a host that passes none keeps text previews.
- `./files`: `FilePreview layout="canvas"` fills the flex column it is put in instead of drawing boxes of a fixed height
  (PDF pages up to `PDF_PREVIEW_CANVAS_MAX_WIDTH`, texts up to `TEXT_VIEWER_BYTES` = 1 MB); `versionId` previews a
  stored version. New block `FileViewer`: one file on a wide surface (name, facts, preview, version choice, download)
  through the file manager's adapter. `PdfPreview` takes `maxWidth`, `TextPreview` `layout` and `maxBytes`;
  `useTextHead` / `readTextHead`, `startFileDownload`.
- `./markdown`: `MarkdownPreview untrusted` for a text of unknown origin (an uploaded file): raw HTML stays text,
  pictures are not loaded (`[image: …]`), no element that loads a resource survives the sanitiser, links keep
  `http(s):` / `mailto:` and open in a new tab without opener and referrer. Pure parts: `remarkUntrustedContent`,
  `restrictMarkdownSanitizeSchema`, `rehypeOutsideLinks`, `untrustedMarkdownUrl`; `MarkdownLibrary.untrusted`.
- `./files`: a text file is edited in place. `FileViewer canWrite` offers "Edit" for Markdown, TXT, CSV and source
  files up to 1 MB when the adapter has the new actions `saveText` and `saveTextAsCopy` (with capability `versions`;
  `features.editText`): a plain text field (`FileTextEditor`), Save writes a new version on top of the version the
  edit started from (`FileTextSaveInput.baseVersionId`). The adapter answers `conflict` when the file has a newer
  version; then nothing is overwritten — the reader keeps editing, loads the newer version or saves the draft as a
  copy beside the file. Pure rules `fileTextEditRefusalOf`, `fileTextDraftSourceOf`, `fileTextForSaving`,
  `copyFileNameOf`; `FileViewer` gains `leading`, `canWrite`, `writesAllowed`, `onTextSaved`, `onTextCopySaved` and
  shows the state of a newer version that waits for its check.
- `./files`: `FileManager variant="compact"` for a narrow surface that gives the height (a canvas beside a chat): no
  folder tree and no quota, a file opens in place in `FileViewer` with a way back, every action by the same rights as
  on the page; `initialState` says where a manager without URL adapters starts. Its table leaves out the columns
  Type, Links, Uploaded by and the dates, so the name, the status, the size and the row's actions fit.
  A file is renamed from its row (`FileNameDialog`, `FileItemHandlers.onRename`), since there is no details drawer;
  the write actions of a row are left out, not drawn switched off, for a viewer without the write right
  (`FileItemActions hidesUnavailable`, also on `FileCard`; the page and embedded variants keep their look).
- `./files`: the preview draws a PDF the server renders of a document (`FileView.hasPdfRendition`, kind
  `pdf-rendition`, `getDownload` variant `PDF_RENDITION`); `FileDownloadView.state` (`pending` → asked again every
  3 s, `failed` → "No preview could be made …") and `message`.
- Fixed: the preview (drawer and viewer) kept showing the content before when a new version passed its check and
  became current while the file was open (an upload, an edit); it now fetches again at that moment.
- Fixed: `CodeText` kept the colours of the text before when a new text had the same length and the same first 64
  characters (now the whole text decides).
- 44 new UI texts, 1 reworded ("This media format has no player here. …").

## 0.7.2

- `./files`: the file activity translates the audience of an access ("· Staff", "· Partner"), what it opened
  ("Preview", "Original") and the event types marked with a context ("Viewed", "Moved", …) in every locale, on the
  changes and the accesses tab. The drawer looked these texts up without their context, so the key
  `Staff__file-access-audience` of the manifest never matched. New pure helpers `translateFileEventType`,
  `translateFileAccessAudience`, `translateFileAccessVariant` (for a host's own `formatEventType`); `FILE_EVENT_LABELS`
  keeps its shape and export.

## 0.7.1

- `./agent-ui`: a mark of the agent no longer lands behind the compact agent window. `useAdminUiAgentScreen` returns
  `highlighterOptions` for `DomScreenHighlighter` of `@mgamadeus/ddd-agents/ui` ≥ 0.3.2 (`getOccludingRect`,
  `onHighlight`): the highlighter scrolls the marked element into the band the window leaves free. The window is the
  first element with `data-agent-panel` (`AGENT_PANEL_ATTRIBUTE`), or what the new option `findAgentPanel` returns;
  the new option `onHighlight` receives each mark (`coveredAfterScroll` when the element stays covered) so the host
  can make the window smaller or move it. Pure helper `findOccludingRectOfAgentPanel`; contract types
  `ScreenOccludingRect`, `ScreenHighlightEvent`. Additive: without `data-agent-panel` and the spread options nothing
  changes.

## 0.7.0

- Removed: the entry `./sandbox`. The sandbox administration left `mgamadeus/ddd-agents` (0.3.0) for
  `mgamadeus/ddd-agent-sandbox`; its screens are the npm package `@mgamadeus/ddd-agent-sandbox`: import
  `createSandboxesApi` and the payload types from `@mgamadeus/ddd-agent-sandbox`, and `SandboxesScreen`,
  `SandboxDetailScreen`, `useSandboxActions`, `SandboxFilePreview` from `@mgamadeus/ddd-agent-sandbox/screen`. Its texts
  travel with it (its own `i18n-keys.json`). The showcase drops its sandbox section and `showcaseSandboxesData`.
- New entry `./agent-ui`: the adapters of `Agent.UI` (`@mgamadeus/ddd-agents/ui` ≥ 0.3.0) for screens built from the
  package. `useAdminUiAgentScreen({ navigation, canAccess, navigate, filtersByTargetKey, viewsByTargetKey,
  ignoreOverlayKinds, findRoot, onOpened })` returns `targets` (`ScreenTargetSource` from the shell's navigation tree,
  rights applied), `navigator` (`ScreenNavigator` over the host's router: refuses with `UNSAVED_CHANGES` or
  `DIALOG_OPEN` from the navigation guard, waits until the opened screen settled), `isVisible`, `readerOptions` (for
  `DomScreenReader`) and `uiStateSource` (`AgentUIState`: route path and parameters, tab, view, unsaved and invalid
  field references `f.<name>`, open overlay kind, visibility). Pure helpers: `buildScreenTargets`,
  `matchScreenTarget`, `buildScreenTargetHref`, `buildAgentUIState`, `describeNavigationBlocker`,
  `describeUnsavedChanges`, `fieldReferenceOf`. The entry never imports the agents package (structural copy of its
  contracts); no new peer.

## 0.6.0

- Removed: the entry `./clouddrive`. The drive screen of `mgamadeus/ddd-clouddrive` is now the npm package
  `@mgamadeus/ddd-clouddrive`, released with the Composer module: import `createCloudDriveApi` and the payload types
  from `@mgamadeus/ddd-clouddrive`, and `CloudDriveScreen`, `CloudDriveSpacePicker`, `useCloudDriveFileAdapter`, the
  file actions and the mapping helpers from `@mgamadeus/ddd-clouddrive/screen` (unchanged API). The showcase drops its
  drive section and `showcaseCloudDriveData`. `./files` stays the generic file manager.

## 0.5.5

Who created a folder, the on-behalf account in the list, and trashed folders in the trash; additive.

- The table's "Uploaded by" column and the grid card add "(on behalf: …)" like the drawer
  (`personWithOnBehalfOf(name, onBehalfOf, t)` in `./files`).
- New optional `FolderView.createdBy`, `createdOnBehalfOf`, `createdAt`, `updatedAt`; the drive adapter fills them
  from `createdByName` / `createdOnBehalfOfName`. The table shows them in "Uploaded by", "Created", "Updated"; the
  folder card shows "Created by %user%" (new key).
- Trash: a trashed folder (empty or not) is a row of its own. New optional `FileView.isFolder` (trash only): folder
  icon and type, no size, status, details or download; restore and delete permanently take its id. The drive adapter
  kept only files of `GET …/trash` and dropped trashed folders; it now keeps them.

## 0.5.4

The uploader's and the version author's on-behalf account (impersonation) next to the name; additive.

- New optional `FileView.uploadedOnBehalfOf` and `FileVersionView.uploadedOnBehalfOf`. The drawer shows them next to
  the name in "Uploaded by" and in each version line, with the activity's own text "(on behalf: %name%)" (no new key:
  a host's existing translation applies).
- The drive adapter maps `DriveNodeListItem.createdOnBehalfOfName` and `DriveFileVersionListItem.onBehalfOfName`
  (ddd-clouddrive ≥ 0.1.0-rc.20); older servers leave them empty.

## 0.5.3

Two fixes of `./files` from a host's second browser check; additive.

- The folder bar (crumbs, path bar, quota) really sticks below the host's top bar: it moved out of the header block (a
  parent only as tall as the bar, so it had nothing to stick against) into the wrapper of the list. Checked in a
  headless browser at 1280×520, embedded and in the page frame (`test/consumer/fixtures/next-app/browser-files.mjs`).
- The open drawer follows a version that is still being uploaded or checked: it fetches the file and its versions again
  every 4 s (`FILE_CHECK_POLL_INTERVAL_MS`), and on window focus, until the check ends; a hidden tab does not poll. When
  the check ends, the list fetches its rows again. New: `FileManagerAdapter.useFile(fileId, options?)` with
  `FileQueryOptions.pollingIntervalMs`, optional `refetch` on `FileQueryState` and `FileListState`,
  `isFileBeingChecked()`. The drive adapter maps the interval to RTK Query's `pollingInterval`. An adapter that ignores
  the option keeps working (no polling).

## 0.5.2

Fixes of `./files` and `./clouddrive` from a full browser check of a host; additive.

- The path bar shows why a location was not found: the field stays focused (read-only, not disabled) while the
  location resolves, so the blur no longer closed the bar before the error arrived.
- The folder bar (crumbs, path bar, quota) sticks below the host's fixed top bar (`top-[var(--nav-h)]`) instead of
  under it.
- A restore shows the restored content at once: `FileView.contentVersion` (new, optional; the drive sets the current
  version's number) is part of the preview's key, so another current version fetches the preview again.
- A file in the trash shows a note instead of a preview and asks for no preview URL (the drive releases trashed content
  as a download only).
- A closed drawer holds no queries of its file (it keeps drawing the last file while it slides out), so a file trashed
  or purged afterwards is not fetched again.
- An explicit empty URL parameter wins over the saved list state (`useUrlListState`): `?tab=&folder=` opens the files,
  not the trash or the last folder. The saved state comes back only when the URL carries none of the list's keys.
- The drawer takes a file's trash state from the file (`deletedAt`) when the adapter reports it: a live file opened
  with `tab=trash` is shown live.
- A jump to another space (`drive/<id>`, a mount path) asks only that space's folders: the drive adapter never uses the
  previous space's root or folder tree while the new one loads.
- File and folder cards carry `data-row-key` (no `EntityListGrid` warning).
- Version notes the system wrote are drawn in the reader's language: `FileVersionView.systemNote` (new:
  `RESTORED_FROM_VERSION`, `MOVED_FROM_AREA`, `COPIED_FROM_PATH`), mapped from the drive's `commentCode` /
  `commentParameters` (ddd-clouddrive ≥ 0.1.0-rc.19); no internal ids, the source area and path only when the server
  sends them. Free text stays `comment`.

## 0.5.1

Fixes of `./sandbox` from the first host integration; additive elsewhere.

- Status badges translate: `SANDBOX_STATE` and `SANDBOX_ACTION_OUTCOME` carry their translation context on the map
  (`Offloaded`, `Idle` … were shown in English although the host had translated them).
- Tab and section names translate: `EntityTab.context` (new, optional) and `EntityListCard.labelContext` (new, optional)
  pass the context of a marked label; the sandbox tabs and list cards use them.
- Commands show their state: `AgentSandboxCommand.status` (`RUNNING` / `EXITED` / `KILLED` / `TIMED_OUT`, ddd-agents
  ≥ 0.1.34) as a badge (`SANDBOX_COMMAND_STATE`, `sandboxCommandStateOf`); the exit code next to EXITED. Without a
  status: an exit code is EXITED, none is "state unknown" — a killed or timed-out command is never shown as running.
- The audit names a killed job as one text, `Kill job %id%` (context `sandbox-action`).
- File content resolves to the shared download shape `{ blob, filename, contentType, isTruncated }`
  (`readSandboxFileContent`, `fileNameOfContentDisposition`), so a store that ignores `payload.blob` needs no other
  rule. **Breaking for direct callers** of `useSandboxFileContentMutation`: read `.blob` instead of the bare `Blob`.

## 0.5.0

New entry `./sandbox` for mgamadeus/ddd-agents 0.1.32 (`AgentSandboxesControllerTrait`). Additive for every other
entry.

- `./sandbox`: `createSandboxesApi({ baseApi, apiPrefix })` (+ `createStaticSandboxesApi`), `SandboxesScreen` (every
  workspace: state, last activity, disk and memory against their limits with the peak, mount mode and its reason,
  runner, owner, conversations, a running-turn marker; start / warm up, offload, end per row; "not set up" without a
  host administration) and `SandboxDetailScreen` (facts, then the tabs Files — read only, the safe preview —, Unsaved
  changes, Processes & jobs with kill, Commands with exit code, duration and output tails, Conversations with
  `buildConversationHref`, Session log, Audit). `useSandboxActions`: confirmations, reset with the typed name, a reason
  and `force` while a turn runs (also on the server's 409). Everything from the sandbox is escaped text; file previews
  only for JPEG / PNG / GIF / WebP (`<img>`), PDF (host pdf.js) and plain text.
- `./logic`: `InjectedRequest.responseHandler` takes a function (raw bytes for a mutation).
- `./showcase`: the `sandbox` section, `showcaseSandboxesData`.

## 0.4.4

The release of 0.4.3 (its tag was never published: the text manifest carried the old version). Same content as
0.4.3 below.

## 0.4.3

For mgamadeus/ddd-clouddrive 0.1.0-rc.14 (rc.10 – rc.13 keep working; the path bar's `drive/<id>` and the accesses need
rc.14 / rc.11).

- `./files`: the location lives in the URL. `folder` holds a path (`/Templates/Typst`; a folder id still works), the
  trash is `tab=trash` (an old `folder=trash` still opens it), the drawer's activity tab `fileTab=accesses`;
  `urlKeys` renames every key for the host. Area, folder and tab changes are history entries (Back / Forward step
  through folders); search, filters, sort and view replace. A path that names no folder shows the nearest one with a
  notice; a file's path opens its folder and details.
- `./files`: sticky breadcrumbs with a menu of the folders beside each crumb; the path bar (last crumb, its pencil or
  Ctrl/Cmd+L): `/a/b`, `drive/<id>`, `/workspace/drive/…`, `drivespaces/<mount>/…`, folder-name completion, a clear miss
  (`FilePathBar`, pure helpers in `filePaths.ts`). "Copy path" and "Copy link" on every file and folder, in the drawer
  too (`FileCopyMenu`, `buildLink`). `FolderTreeActions` writes are optional (readers get the copy entries).
- `./files`: capabilities `location.resolveLocation` (paths the tree cannot resolve), `activity.useAccessEvents` (a
  Changes / Accesses switch in the drawer: viewed, downloaded, staff or partner, preview or original, the address when
  given) and `audience: 'partner'` (no purge, empty trash, area settings or maintenance). `readOnlyNotice`.
  `FileDownloadOptions.variant` adds `THUMBNAIL`.
- `./clouddrive`: `space`, `path`, `file`, `fileTab`, `tab`, `view`, `q`, filters and `sort` in the URL
  (`CLOUD_DRIVE_URL_KEYS`; the screen no longer keeps the space in component state); `?node=<id>` opens a node by id
  (`CLOUD_DRIVE_NODE_KEY`). The path bar resolves through `GET /spaces/{id}/resolve` (`useResolveDriveLocationMutation`,
  `driveLocationResolutionOf`, `driveLocationMissOf`) and switches space. `createCloudDriveApi({ audience: 'shared' })`
  for a partner mount. Events ask `eventGroup=changes`, the accesses `eventGroup=accesses`; a preview asks
  `purpose=INLINE`, a download `DOWNLOAD` (`drivePurposeOf`), list pictures stay the server's thumbnail URLs (never
  recorded).
- `./clouddrive`: the picker's heading is `groupLabel` (translated); `displayGroup` (an ordering code) is shown only
  without a label.
- `./logic`: `UrlStateAdapter.push` (optional), `useUrlListState({ pushKeys })`, `renameUrlStateKeys`;
  `useNextUrlStateAdapter` and `useMemoryUrlState` implement `push`.

## 0.4.2

For mgamadeus/ddd-clouddrive 0.1.0-rc.12 (older servers keep working).

- `./files`: scan status `BLOCKED` (refused by the area's type rules, not malware) beside `INFECTED`; the newest version's
  state adds `infected` (`blocked` now means the type rules) and shows `newestVersionNumber` and `newestVersionReason`
  in the drawer.
- `./clouddrive`: the picker groups by `displayGroup` (else `groupLabel`) in the server's order; the quota is
  `quota.effectiveQuotaBytes` (else `quotaBytes`, `effectiveQuotaOf`); a file's newest version maps
  `latestVersionNumber`, `latestVersionScanStatus` and `latestVersionStateReason`; `BLOCKED` maps to the file status.

## 0.4.1

Additive.

- `./clouddrive`: the space picker keeps the server's order (group, then name) and shows a second line per space (file
  count · used size; `CloudDriveSpacePicker spaces`); `groupDriveSpaces` moved to the pure mappers. The storage pill's
  tooltip lists the usage split when the server sends it (`quota.currentVersionBytes`, `olderVersionBytes`,
  `trashedBytes`, `pendingBytes`; `driveUsagePartsOf`). A file whose newest version is not current shows its state
  from `latestVersionScanStatus` when the item carries it (being checked, check failed, blocked). A folder's count is
  its entries (`1 entry` / `5 entries`): the drive counts files and folders.
- `./files`: `FileView.newestVersionStatus` + `newestVersionStateOf` + `FILE_NEWEST_VERSION_STATE` (table, card and
  drawer name a failed or blocked new version instead of "being checked"); `FolderView.entryCount` +
  `folderContentLabel`; `FileAreaView.usageParts` and `QuotaPill parts` (tooltip lines).

## 0.4.0

Breaking for `./clouddrive`: the screen needs mgamadeus/ddd-clouddrive ≥ 0.1.0-rc.10.

- New entry `./files`: a generic file manager on the host's API. `FileManager` with a `FileManagerAdapter` (opaque area
  keys and ids) and optional capabilities — `trash`, `versions` (replace, restore an older version, delete older),
  `activity`, `links` (host-defined target kinds, link dialog, linked / not linked filters, link tabs),
  `moveAcrossAreas` (area picker, drops on other areas, confirmation from the move preview), `filters`, `workingCopy`,
  `malwareScan`; slots `headerActions`, `renderAreaSettings`, `renderAreaMaintenance`, `renderAreaPicker`,
  `formatEventType`. Folder tree, grid and table, search and filters in the URL state, upload tray with progress
  (`useFileUploadQueue`, `uploadWithProgress`, `precheckUpload`), drag and drop on the browser's own events, details
  drawer with preview (raster images, PDF through the host's pdf.js, text; SVG and HTML never rendered), facts, links,
  versions and activity, the trash. `createStaticFileManagerAdapter` and `showcaseFilesData` for reviews and tests.
- `./clouddrive` rebuilt on `./files`: `CloudDriveScreen` is the file manager on the drive with a grouped, searchable
  space picker (`CloudDriveSpacePicker`, `displayName` / `groupLabel` of the server), preview, versions with restore,
  history, malware status, the agents' unsaved changes, filters (type, created, mine) and orders (name, created, size),
  the trash with restore, and purge / empty trash for viewers with the space's manage right. New:
  `useCloudDriveFileAdapter` / `createCloudDriveFileAdapter`, `buildCloudDriveFileActions`, the mappers
  (`driveFileViewOf`, `driveFolderViewsOf`, `driveChildrenArgOf`, `emptyDriveTrashFully`, …), and the operations of
  rc.10 on `createCloudDriveApi` (`useDriveSpaceQuery`, `useDriveTrashQuery`, `useDriveFoldersQuery`,
  `useDriveVersionsQuery`, `useDriveEventsQuery`, `useRestoreDriveVersionMutation`, `useUpdateDriveNodeMetadataMutation`,
  the space-scoped bulk `useMoveDriveNodesMutation`, `useTrashDriveNodesMutation`, `useRestoreDriveNodesMutation`,
  `usePurgeDriveNodesMutation`, `useEmptyDriveTrashMutation`; children and search take the list filters).
  `CloudDriveScreen` props: `api`, `title`, `initialSpaceId`, `initialFolderNodeId`, `initialNodeId` and
  `headerActions` stay; new `description`, `urlStateAdapter`, `drawerUrlAdapter`, `loadPdfJs`, `renderAreaMaintenance`,
  `renderAreaSettings`, `formatEventType`, `defaultView`, `variant`. `sendDriveUpload` takes an optional `AbortSignal`. Text and
  PDF previews fetch the store's download URL from the browser: the bucket's CORS must allow it.

## 0.3.16

The content of 0.3.15 again: the registry accepted the 0.3.15 publish but never listed it.

## 0.3.15

- Fixed: `./clouddrive`'s breadcrumbs render each separator as a sibling of its item (before, an `<li>` inside an
  `<li>` whenever a folder was open: a hydration error).

## 0.3.14

`./clouddrive` fixes from the first host. Additive.

- Deep links: `CloudDriveScreen` takes `initialFolderNodeId` (opens that folder) and `initialNodeId` (opens the
  folder of a file or folder and selects its row, scrolled into view). Space and path come from the node's
  `ancestors` (mgamadeus/ddd-clouddrive ≥ 0.1.0-rc.3).
- Write access: upload, new folder, trash and restore follow `WriteAccessProvider` (disabled with its reason).
- Times: offsetless backend times are read as UTC (`parseDriveTime`); before, as local time.
- The space picker is controlled from the first render (no React warning); the size column reads "File size" (its
  own text: "Size" was translated as dimensions).

## 0.3.13

New entry `./clouddrive`: the drive screen on the endpoints of `mgamadeus/ddd-clouddrive` (`CloudDriveControllerTrait`).
Additive.

- `createCloudDriveApi({ baseApi, apiPrefix })` injects the operations (spaces, folder pages, name search, node with
  versions, new folder, upload reserve and complete, content URLs, move, trash, restore, file cards for the
  `DriveFiles` widget); `createStaticCloudDriveApi` answers fixed payloads.
- `CloudDriveScreen`: space picker with usage, breadcrumbs, folders and files (system folders and files pending their
  scan marked), direct upload to the object store (single PUT or multipart, every signed header sent unchanged),
  download through a short-lived URL, new folder, trash with undo, name search.
- `sendDriveUpload(reservation, file, onProgress)` and `formatDriveSize()` for hosts with their own upload UI.

## 0.3.12

Delta saves of translatable texts and controls for translations that run on the server. Everything is additive: the
default save mode stays `'replace'`, so a host that sets nothing new sends the same payloads as on 0.3.11. The list and
form actions snapshots are unchanged. README › "Translatable texts: delta saves and background translation".

The problem: a form's save of a translatable field sent `replaceExistingTranslations: true` with the whole store as it
was loaded, and the server replaced the column. A text a background translation (or another user) stored while the
form was open was deleted by the form's next save.

`./logic`:

- `useEntityTranslations` gains `translationSaveMode` (`'delta' | 'replace'`, default `'replace'`), `getBaseline()`
  (the texts of the last load or save answer), `buildDeltaPayload(texts)` (only the keys changed since the baseline, a
  cleared key as `null`, `replaceExistingTranslations: false`), `hasDelta(texts)`, `buildSavePayload(texts)` (the
  payload of the save mode, `undefined` without a change), `omitScalars(body, keep?)` (delta mode: no plain value of a
  translatable field; a NULL next to merge mode clears the column on MariaDB only), `commit(texts)` and
  `rebase(newerEntity, texts)` (untouched keys take the newer text and move into the baseline, touched keys stay in the
  delta; returns `{ stored, values, hasDelta }`; the newer keys become tabs).
- Pure, also in `./logic/pure`: `buildTranslationDeltaStore`, `buildDeltaTranslationInfos`, `hasTranslationDelta`,
  `rebaseTranslations`, `storedTranslationTexts`, `omitTranslatableScalars`, `rebaseEditedValue`, and the progress of
  a server-side translation: `translationProgressRowsOf` (parts → one row per language: running, pending, failed,
  done), `parseTranslationFailureMessage`, `hasOpenTranslationPart`, `isOpenTranslationPart`, `isOpenTranslationRow`,
  `endedTranslationPartIds`, `translationLanguageCodeOf`, `translationLanguageCodesOf`; types
  `DeltaTranslationInfos`, `TranslationDeltaStore`, `TranslationSaveMode`, `BackgroundTranslationRow`,
  `BackgroundTranslationFailure`, `BackgroundTranslationPart`, `BackgroundTranslationStatus`, `RebasedFormTranslations`.
  `TRANSLATION_INFOS_OBJECT_TYPE` is also exported from `./logic/pure`.

`./translations`:

- `BackgroundTranslationControls`: the translation controls driven by the host's progress rows (`pending`, `running`,
  `done`, `failed` with reason, properties and detail; `failureReasonLabels` for the host's reason codes), no cancel,
  an optional "Dismiss" once nothing runs, "Save and translate" while `isDirty`, `disabledReason` as text. The chips
  carry no native `title` (the locale's name is screen-reader text).
- `TranslationControls` and `BackgroundTranslationControls`: `localeMarkers` (a count per locale key or language, e.g.
  texts whose source changed after the translation) draws a marker with the count on the chip and a summary line;
  `markerLabel`, `markerSummaryLabel` (`null`: no line). `TranslationControls` takes `isDirty` for the "Save and
  translate" label. Without the new props it renders as on 0.3.11.
- `AppTranslationKeyDrawer`: a value row takes a newer stored copy of its value (a background generation, another
  user) for every part the user did not change; it kept the text it was mounted with, and its next save wrote that
  older text over the newer one. The key form keeps the user's changed fields when a newer copy of the key arrives
  (`reset(…, { keepDirtyValues: true })`) instead of discarding them.
- The showcase's bound translatable form uses delta mode; a `BackgroundTranslationControls` sample.

New data attributes (`tokens.json`): `data-translation-status` on a progress row, `data-translation-marker` (the
count) and `data-translation-marker-summary`. New texts with hints in `i18n/hints.json` (`i18n-keys.json` regenerated).

Tests: unit tests of the delta, the rebase, the null / empty / omitted cases on a model of the server's merge mode and
of the progress rows; `options-0312-render.mjs` (server render of the hook and both controls); a browser check
(`app/translation-delta`): a background write while the form is open survives its save, and a reload rebases the form.

## 0.3.11

Fix of the navigation guard of 0.3.10; no API change. The list and form actions snapshots are unchanged.

- `./primitives`: `DialogContent` and `SheetContent` reported themselves as open overlays from the wrapper component,
  which renders while the dialog is closed when a host keeps `<Dialog><DialogContent/></Dialog>` mounted (only Radix's
  inner content unmounts). Every mounted but closed dialog or sheet then counted as open, and `canNavigate()` answered
  `{ allowed: false, reason: 'dialog-open' }` with nothing on screen. The report now comes from an element inside the
  Radix content (`OverlayPresenceMarker`), which exists only while the overlay is open or closing.
- `./list`: in development, `EntityListGrid` warns once per page when cards render but none carries `data-row-key`
  (the card component drops unknown `data-*` props; spread them onto its root or set `data-row-key` from
  `EntityCardProps.rowKey`).
- The consumer test has a browser check of the guard against a dialog and a sheet kept mounted while closed.

## 0.3.10

Stable hooks for a host's tools that read the screen, navigate or highlight elements (an agent embedded in the admin,
an end-to-end test). Everything is additive: a host that sets nothing new renders and behaves as on 0.3.9. The list and
form actions snapshots change by the new data attributes only (`data-row-key` on rows and cards, `data-agent-skip` on
skeletons and the bulk bar). README › "Screen state for agents and tests".

`./list`:

- Every row of `EntityListTable` and every card of `EntityListGrid` (also the phone cards of `EntityListBody`) carries
  `data-row-key="<getRowKey(item)>"`. A card gets it on the element `renderCard` returns (unless it sets its own; a
  fragment or text card gets none); the renderer also receives `rowKey` (`EntityCardProps.rowKey`).
- `onListStateChange(state)` on `EntityListBody`, `EntityListTable`, `EntityListGrid` (`EntityListDataProps`): after
  the first render and after every change, never on the server; the body reports once for its views. `EntityListState`
  `{ view, rowKeys, selectedRowKeys, columnIds, filters, sort, isLoading, hasError }`; `activeFilters` (e.g.
  `list.debounced`) fills `filters` (empty values dropped).

`./logic`:

- `buildEntityListState`, `sameEntityListState`, `useListStateReport(onChange, buildState)` (a host's own view);
  `EntityListState`, `EntityListStateInput`.
- `useUnsavedChangesGuard(isDirty, confirm, options?)`: `UnsavedChangesGuardOptions` `{ formId?, label?, form?, ignore?,
  dirtyFieldNames? }`; with `form` the changed fields are read when asked, compared like `useFormDirty`
  (`dirtyFormFieldNames(values, baseline, ignore?)`, dotted paths).
- `UnsavedChangesRegistry.getDirtyForms?()` (optional on the interface, always present on the package's registry) and
  an optional third argument of `setDirty` (`DirtyFormDetails`); `hasUnsavedChanges()` is unchanged. `DirtyForm`
  `{ formId, label?, dirtyFieldNames }`.
- `useNavigationGuard()` → `{ canNavigate(options?), getDirtyForms(), getOpenOverlays() }`; the same functions outside
  React (`canNavigate`, `getDirtyForms`, `getOpenOverlays`, `subscribeUiActivity`, `decideNavigation`).
  `NavigationDecision` `{ allowed, reason?: 'unsaved-changes' | 'dialog-open', dirtyForms, openOverlays }`: unsaved
  changes refuse first, then an open package overlay; `ignoreOverlayKinds` lets kinds through. The page-wide store
  lives on `globalThis` (`UI_ACTIVITY_KEY`), shared by two copies of the package. Also in `./logic/pure`.

`./form`, `./primitives`, `./shell`:

- `FormDialog isDirty` lists the open dialog in `getDirtyForms()` (title as label when it is text, fields with `form`).
  `CronFormDrawer` and the app translation key drawer pass their form and label to the guard.
- `DialogContent` (kind `dialog`) and `SheetContent` (kind `sheet`) report themselves while mounted; `overlayKind`
  (`OverlayPresenceKind | null`) sets the kind or turns it off; a `forceMount` content never reports. `FormDrawer`
  reports `drawer`; the shell's mobile menu does not report (a navigation closes it).

Attribute convention (listed in `tokens.json` `dataAttributes`): `data-agent-anchor` (set by the host on regions),
`data-agent-secret` (never read the value out), `data-agent-skip` (the subtree is chrome, not content).

- `data-agent-secret`: `Input type="password"`. The package has no other password, key or token field.
- `data-agent-skip`: `Skeleton`, the `EntityListViewToggle` fieldset, the clear button of `SearchField`,
  `EntityListBulkBar`, the ✕ of `FormDrawer`, the sidebar's collapse toggle, `ShellMenuButton`, the `Toaster` region
  (`./notify-sonner`).

Tests: unit tests for the dirty-form listing, the field names, the navigation decision and the list state; the server
render `options-0310-render.mjs` (in `test:render` and the consumer run): row keys on rows and cards, the secret and
skip attributes, no list report on the server, the navigation guard.

## 0.3.9

Optional props for hosts that moved their list table, admin frame and app translations screens onto the package. A
caller that sets none of the new props renders as on 0.3.8, with two exceptions: the default tie-break of
`sort="severity"` on `./crons` (**behaviour change**, see there) and the selection cell of a table with column tracks
(a fix, see `./list`). The list and form actions snapshots are unchanged.

`./list`:

- `EntityListTable` (and `EntityListBody`): `cellPaddingX` (`number | { inner, edge? }`, px): the inline padding of
  every cell instead of 16 px / 24 px at the card edge, through `--list-cell-px` / `--list-cell-edge-px` on the
  table's host; `columnWidthBox="content-box"` tracks add that padding and the selection column's default width follows
  the edge (edge + 16 px). Helpers `resolveListCellPadding`, `listCellPaddingAt`, `LIST_CELL_PADDING` (`./logic`).
  No `columnGap`: a gap between tracks would show the scrolled content between pinned cells.
- `showEmptyState={false}` on the table, the grid and the body: no built-in empty and no-results block (the error and
  the loading announcement stay).
- `sortIconPosition` (`'start' | 'end' | 'auto'`, default `auto`: before the label in an end-aligned column, as
  before; also per column) and `sortButtonClassName`; `isSortIconFirst` (`./logic`).
- `headerRowClassName` (the header `<tr>`), `headerCellClassName` (every cell of the header row: columns, selection,
  row index and the filler alike, e.g. its height), `tableClassName`, `skeletonClassName`.
- `scroll={false}` (table, body, grid): the table, its page-sticky host and the grid sit in the page flow (no
  `md:flex-1 md:min-h-0`, the grid no `md:overflow-y-auto`); the table still scrolls sideways.
- `selectionHitArea="cell"`: the select-all header cell is a target too (a press beside the checkbox selects or clears
  every loaded row).
- Fix, tables with column tracks only: the selection cell is sized by its track (`selectionColumnWidth` now widens the
  cell, not only the track; it kept `w-10`) and the checkbox sits centred (the table-cell `translate-y-[2px]` offset is
  dropped in the grid rows). Content-sized tables are unchanged.
- `pinEdge="overlay"`: the edge reads the optional variables `--list-edge-width`, `--list-edge-color`,
  `--list-edge-shadow-offset`, `--list-edge-shadow-blur`, `--list-edge-shadow-color` and `--list-edge-fade` (a gradient
  from the table's surface to transparent over the scrolled content); unset it draws as before. Listed in `tokens.json`
  (optional).

`./shell`:

- `AppShell contentElement="div"` (pages that bring their own `<main>`); `topBarAttributes`, `sidebarAttributes`
  (`data-*`), `sidebarClassName`; `ShellSidebar` takes `data-*`.
- Navigation rows: `navGroupRowHover="row"` (a group with its own page tints as one row instead of link and caret
  apart), `navGroupToggleClassName`, `navActiveRowClassName`, `navActiveGroupClassName`, `navRowClassNameFor(item)`;
  rail: `railFlyoutItemClassName`, `railFlyoutActiveItemClassName`, `railTooltipDelayMs`. `ShellNavDisplay` /
  `ShellNavDisplayProvider` carry them (`groupRowHover`, `groupToggleClassName`, `activeRowClassName`,
  `activeGroupClassName`, `rowClassNameFor`, the rail names, `linkProps`).
- Link props: `navLinkProps` (an object or `({ key, href }) => props`, `ShellNavLinkPropsOption`) and `linkProps` on a
  navigation item reach the host's link component (`{ prefetch: false }`) on every in-app link `ShellNavLink` draws;
  never on `external` entries.
- `ShellMobileMenu` (and `AppShell` with the `mobileMenu` prefix): `overlayClassName`, `closeButton` (a button that
  closes the menu; `false`: none), `navClassName`, `footerClassName`, `description` (wired as `aria-describedby`; without
  it the menu stays undescribed as before). `SheetContent` takes `overlayClassName`.
- `ShellBreadcrumbs`: `itemClassName`, `ariaLabel`, `foldBy="viewport"` (fold by the window's width, media queries;
  `BreadcrumbFoldBasis`).
- `AccountMenu`: `triggerAriaLabel`, `initials`, `avatarFallbackOnError` (a failing image shows the initials;
  `AccountAvatar fallbackOnError`, `initials`), entry `className`. `LanguageMenu` / `LanguageMenuSub` /
  `LanguageMenuItems`: `optionClassName`, `checkClassName`, `allowReselect`.

`./shell-background`:

- `ShaderBackground`: `displacementImageSize` (the texture a host image is resampled to; a power of two from 16 to 2048,
  default 256; `displacementTextureSizeOf`, `DISPLACEMENT_IMAGE_SIZE`), `displacementImagePlaceholder` (`noise`
  default, `none`, or a CSS colour on the layer until the image is drawn; an unreadable image falls back to the
  generated field), `observeAttributes` (default `SHADER_BACKGROUND_OBSERVED_ATTRIBUTES`: `class`, `style`,
  `data-theme`), `data-*` on the layer.

`./translations`:

- `AppTranslationsScreen confirmGenerateAll` (`boolean | 'auto'`): absent as before (asks exactly when
  `renderGenerationEstimate` is set); `true` always, `false` never; `'auto'` asks unless the renderer answers `null`
  for `{ kind: 'all' }`. The renderer runs inside the dialog, so `'auto'` probes it before opening: with
  `loadGenerationPreview` the estimate is loaded first (the button is disabled and `aria-busy` meanwhile) and the
  renderer gets its answer; a failed load asks and shows the error. `isGenerationEstimateEmpty` exported.
- `languageFilterOptions(languages) => FilterOption[]`: the language filter's options from the loaded languages
  (restrict to the active ones, label `code · name`).

`./provider`, `./logic`:

- `AdminUiProvider confirmWithRichDescription` (`'package'` or a service): with a host `confirm`, a confirmation whose
  description is not text (an element, a list) goes there instead of the text-only host service (a phrase confirmation
  still goes to `confirmWithPhrase` first). `isTextConfirmDescription`, `routeConfirm`, `ConfirmRoutes`.

`./crons`:

- **Behaviour change**: `sort="severity"` breaks a status tie by name only again, as before 0.3.7: the 0.3.7 tie-break
  by the most recent failure / run made rows of one status swap places between refreshes. `severityTieBreak="recent"`
  restores the 0.3.7 / 0.3.8 order. `compareCronsBySeverity(left, right, options?)` and `sortCrons(crons, sort,
  severityCompare?, options?)` follow the same default (`CronSeverityOptions`); a host calling them without options
  gets the name tie-break.
- `severityStatusOrder` (default `CRON_STATUS_SEVERITY`, unchanged: missing command, failing, overdue, running, ok,
  paused) ranks the statuses, e.g. failing before a missing command; `cronStatusRank(status, order?)`.

Tests: unit tests for the padding, sort arrow, texture size, confirmation routing and crons options; the server render
`options-039-render.mjs` (in `test:render` and the consumer run) and the browser run `browser-options-039.mjs`
(`app/options-039`: select-all cell, track selection cell, group row hover, mobile menu description, avatar fallback,
reselect, confirmation routing, the estimate probe).

## 0.3.8

Fix for hosts that bind their colours in a JS config; no API change.

- `./list` (and every package table: issues, crons, workers, translations): the rule under the header of
  `EntityListTable` read `var(--color-border)` bare (`shadow-[inset_0_-1px_0_var(--color-border)]`). A host that binds
  its colours in a JS config (`@config`) defines no `--color-*` properties, so the rule was missing. The header cells
  now carry `shadow-list-header-rule`, a utility of `components.css` that reads the border colour through the theme
  (`--theme(--color-border)`). The list snapshot changes by that class name only.
- The consumer test's second host (channel values) now binds its colours in a JS config, like such a host, and fails
  on any `var(--color-…)` in the built CSS that the CSS never defines.

## 0.3.7

Optional props for the translations, crons and issues screens and host cache tags per operation. Everything is
additive: a caller that sets none of the new props renders as on 0.3.6, except the tie-break of `sort="severity"` on
`./crons` (see there). The list and form actions snapshots are unchanged.

`./translations`:

- `AppTranslationsScreen languageFilter="multiple"`: "Has a value in any of these languages" as a multi-select; the URL
  key `language` holds the ids comma-separated; the root filter and the expand use `in`
  (`appTranslationValues.languageId in ["3","5"]`), one id filters exactly as the single variant. The helpers
  `buildAppTranslationKeysLanguageFilter`, `appTranslationKeysExpand` and `buildAppTranslationKeysListArgs` take a list
  of ids too (`AppTranslationKeysLanguageSelection`, `appTranslationKeysLanguageIds`).
- `cardSort` (`boolean | { labels }`, default `false`): a sort select in the toolbar while the keys show as cards (the
  card view, and the cards below `md`), with ID, Key and the host columns' `sortKey`s, each ascending and descending;
  labels from `labels`, else the column's text header, else the key.
- `renderGenerationEstimate(preview, scope)` and `loadGenerationPreview(scope)` (also on `TranslationCompleteness`):
  host content in the confirmation before a generation, below the package's text, with a skeleton while the loader
  runs and the error when it fails (the generation can still be confirmed). Scope `{ kind: 'locale', localeId,
  writingStyle, locale }` or `{ kind: 'all' }`; without a loader the renderer gets the package's `previewOnly` answer for
  a locale and `undefined` for all. With the renderer "Generate all missing" asks before it starts (without it, it
  starts on the click as before). `GenerationEstimate`, `startGenerationPreview` and the types are exported.

`./logic`, `./workers`, `./translations` (api factories):

- `tags` per operation: each side keyed (`{ provides: { byOperation: { languages: ['HostLanguages'] }, others: [...] }
  }`) or a function `(operation, kind) => tags` (asked once per operation when the api is created; provided by a query,
  invalidated by a mutation). Operation names are the hook names without `use` and `Query` / `Mutation`
  (`WorkersApiOperation`, `TranslationsApiOperation`, the maps `WORKERS_API_OPERATIONS`, `TRANSLATIONS_API_OPERATIONS`).
  The list form keeps applying to every operation. `InjectedHostTags`' sides accept the keyed form (a reader that took
  them as lists narrows with `Array.isArray`); new `InjectedHostTagsOption`, `InjectedHostTagsByOperation`,
  `InjectedHostTagSelection`, `InjectedHostTagsResolver`, `resolveHostTagsOf`, `resolveHostTagsByEndpoint`,
  `hostTagsMemoKey`; `withHostTags` and `hostTagTypes` take an optional operation name map (and the definitions for the
  function form).

`./crons`:

- `detailsPollingIntervalMs` accepts `number | ((cron) => number)` (`CronPollingInterval`, `resolveCronPollingInterval`;
  the function reads the loaded Cron, 0 until it has loaded; a negative or non-finite answer is 0).
- `sort="severity"`: within a status the most recent failure first (the last run, else the newest failed run of
  `recentExecutions`), then the most recent run, then by name (before: by name only); `compareCronsBySeverity`,
  `cronLastFailureAt`, `cronLastRunAt`. `severityCompare(left, right, defaultCompare)` replaces the order with the
  host's (`CronSeverityCompare`); `sortCrons` takes it as a third argument.

`./issues`:

- `environmentLabels` (screen and drawer) accepts `Record<string, string> | ((code) => string | undefined)`
  (`IssueEnvironmentLabels`, `issueEnvironmentHostLabel`).

Texts: new keys "Has a value in any of these languages", "Sort by", "%label%, ascending", "%label%, descending",
"Generate every missing value?", "Every missing value of every active locale and writing style is generated. The
generation runs in the background.", "The estimate could not be loaded.", "Loading the estimate".

## 0.3.6

Fix for hosts whose colour properties hold channels; no API change. The list and form actions snapshots are unchanged.

- `components.css`: the status badges (`[data-slot=badge][data-tone=…]`, since 0.3.3) read the soft surface through
  the theme binding (`--theme(--color-<status>-soft, <status colour at 15 %>)`) instead of the bare `--<status>-soft`.
  A host with HSL channels in its properties and its own binding (`--success-soft: 101 82% 87%`) got an invalid
  declaration, so the badge had no surface, and `ddd-admin-ui-check-tokens` failed on the plain update from 0.3.2.
  `theme.css` binds `--color-<status>-soft` to `--<status>-soft` (else the status colour at 15 %), so a theme.css host
  renders as before; a host with its own binding binds `--color-<status>-soft` itself (`hsl(var(--success-soft))`) or
  gets the 15 % tint. No other package rule reads a colour role bare (the text roles go through
  `--text-color-<status>`).
- The consumer test builds a second host with channel values and its own binding and runs `ddd-admin-ui-check-tokens`
  on it.

## 0.3.5

Layout fixes; no API change. The list and form actions snapshots are unchanged.

- `./issues`: with `customTrendRange`, the trend range wrapper (`data-slot="issues-trend-range"`) no longer widens the
  page on a phone: it is held to its container, so the window switch scrolls inside itself like the environment and
  status switches (with German labels the page scrolled about 200 px sideways at 390 px).
- `./issues`: the events column of the groups table is 128 px wide and its header stays on one line (a translated
  label wrapped inside the word).
- `./crons`: the description under a Cron's name wraps to two lines and ends in an ellipsis instead of being cut at the
  cell edge.

## 0.3.4

Optional props for hosts moving their workers and app translations screens onto the package, URL list state that
follows outside URL changes, and host cache tags on the api factories. Everything is additive: a caller that sets none
of the new props renders as on 0.3.3, except that `useUrlListState` now takes a URL change from outside (see there) and
the wait-time "unknown" of the runs table opens its reason in the package tooltip instead of a native title. The list
and form actions snapshots are unchanged.

`./workers`:

- `WorkerTransportScreen listMaxTop` and `maxTop` on `WorkerMessageRunsTab` / `WorkerProcessesTab`: how many rows
  "load more" reaches (default `WORKER_LIST_MAX_TOP`, 500; `Infinity`: no cap).
- `renderSection(id, section, state)`: a third argument with the screen's state (`WorkersOverviewSectionState`: window,
  search, monitoring, loading, stale, payload; `WorkerTransportSectionState`: transport, tab, window, outcome, process
  filter, monitoring, detail).
- The throughput description names the payload's windows when they are not 5 / 15 min, 1 h and 24 h
  (`throughputDescriptionText`); the sparkline labels name `sequenceWindowSeconds` (`sequenceLabelText`). Truncated
  process keys, message classes and origins open in the package tooltip (`WorkerTruncatedText`), no native titles.
  `workerMessageRunColumns(t)` exported (the runs table's columns for a host table).
- `createWorkersApi({ tags })`: the host's cache tags, provided by every query and invalidated by the restart.

`./translations`:

- `AppTranslationsScreen`: `transformListArgs` (the list request before it is sent), `languageFilter` ("Has a value
  in": a root filter on the values and the same filter on the expand, so a row shows that language's values; URL key
  `language`, renamable through `urlParamNames`), `extraResetKey` (the host's filters restart the list window and the
  selection), `showGenerateAll`, `showCompleteness`, `cardFooter`, `rowActions(key, defaultActions)`, `renderCard` with
  `parts` (`keyLink`, `values`, `actions`, `card`; an `EntityCardRenderer` still fits), `drawerCreateValue`,
  `mapBulkDeleteResponse`, `editableValueLocale`, `valueActions`. The `sortKey` of a host column (through `columns`)
  is sorted on (`<sortKey> <direction>, id <direction>`).
- `AppTranslationKeyDrawer`: `editableValueLocale` (language and country of a stored value editable; a move onto a
  combination another value holds is refused) and `valueActions` (after Save and Delete).
- `createTranslationsApi({ tags, bulkDelete: { mapResponse } })`: host cache tags; the counts of the endpoint's own
  bulk delete answer (`TranslationsApi.mapBulkDeleteResponse`, `AppTranslationKeysBulkDeleteCounts`).
- Helpers `appTranslationKeysExpand`, `buildAppTranslationKeysLanguageFilter`,
  `APP_TRANSLATION_KEY_LANGUAGE_FILTER_KEYS`; types `AppTranslationKeyCardParts`, `AppTranslationKeyCardRenderer`,
  `AppTranslationKeysListArgs`. `renameUrlStateKeys`' `restore` no longer hands a host parameter under a renamed key's
  own name back as the list's filter.

`./logic`, `./next`:

- `useUrlListState` re-syncs its inputs when the URL changes from outside (Back / Forward, a link to the same page with
  other filters, a host write); the echo of its own write is no change. Helpers `readListValues`,
  `externalListChange`.
- `useEntityDrawer({ createValue })` and `ENTITY_DRAWER_CREATE_VALUE` (`'1'`).
- `withHostTags`, `hostTagTypes`, `InjectedHostTags` (also in `./logic/pure`).
- `useNextUrlStateAdapter({ restore: false })` (no saved state comes back) and `savedKeys` (only these parameters are
  saved for `restore`, not a drawer's `edit` or another list's filters; default the whole query as before).

Texts: new keys "Any language", "Has a value in", "Language of the %locale% value", "Country of the %locale% value";
workers "Failed messages %window%", "Handled messages %window%", "Messages in work %window%", "Waiting messages
%window%", "Worker processes %window%", "Messages finished per transport in each window (%windows%), with the rate and
what one worker finished per minute.".

## 0.3.3

Optional props for hosts moving their tables, shells, translatable fields and operations screens onto the package, a
dependency-free `./logic/pure` entry (also CommonJS), and fixes listed per entry. Everything is additive: a caller that
sets none of the new props renders as on 0.3.2, except two screen defaults (the crons status and runs filters, the
issue copy actions) and the badge's `data-tone` (see there). The form actions snapshot is unchanged; the list snapshot
differs only by `data-tone` on its badges.

`./logic/pure` (new entry):

- The dependency-free helpers of `./logic` in an entry of their own, loadable without React and `@mgamadeus/ddd-web`:
  the navigation model and the crumb resolver (`resolveCrumbs`, `resolveDocumentTitle`, `filterNavigation`, …), list
  sort and tracks, URL list state, sticky parameters, date inputs and presets, colour values, image crop geometry, text
  limits, write access, the injected api helpers, `translateText`. Also built as CommonJS:
  `require('@mgamadeus/ddd-admin-ui/logic/pure')` resolves `dist/cjs` (a CommonJS caller has its own copy of the text
  store; pass `t` where a helper takes one). `./logic` exports the same names as before.
- `NavigationIcon` is typed without React's types (a function or class component taking `NavigationIconProps`;
  `lucide-react` icons and every component that took `className` still fit). `TranslateFn` lives in `./i18n`'s store
  (re-exported where it was).

`./list`:

- `EntityListTable` (and `EntityListBody`): `pinEdge="overlay"` (one scroll-edge rule and shadow per side across the
  header and the body instead of one per pinned cell; `data-list-pin-edges="overlay"`, `data-list-edge-overlay`),
  `selectionColumnWidth`, `indexColumnWidth`, `selectionCellClassName`, `indexCellClassName`, `surface` (the colour of
  header and pinned cells, set as `--list-surface`; new token), `selectAllLabel(loadedCount, hasMore)`,
  `columnWidthBox="content-box"` (a fixed `width` and a `minWidth` name the content; the track adds the cell padding).
- Fixes: Shift with a press in the selection cell (and on the select-all cell) no longer selects page text (the
  mousedown default is prevented with Shift); with `rowHover="action"` the pinned cells of a row without an action no
  longer tint on hover (such a row carries `data-list-row-hover="none"`).
- `EntityListBulkBar`: `deleteTranslate={false}`, `deleteClassName`, `deleteCountClassName`; a choice's `className`
  (its label then sits in a truncating span). With `countClassName` the label is one element (`data-bulk-label`), so
  the button's gap no longer opens between the label, the brackets and the count.

`./form`: `FormDialog` `resultActions` (next to Close in the result state), `submitOnEnter={false}` (Enter in a
single-line field does not submit; the button and ⌘S / Ctrl+S still do), `descriptionProps`. `isolateEvents` already
stopped `pointerdown` and `mousedown` as well as `click` (now documented and covered by a browser test).

`./translations`, `./logic`:

- `TranslatableLanguageInput`: `texts` in the change name every language of the store and of `texts`, not only the
  offered ones (a cleared language maps to `''`); the change carries `reason` (`edit`, `clear-all`, `clear-others`); a
  language keeps the key it was typed in while mounted (emptying FORMAL no longer switches the tab to INFORMAL while
  typing); blank texts are dropped from the reported `store` only, not from the editing state (a leading space is
  typable and reported in `texts`). New `TranslatableLanguageMarkdown` (the same binding for the markdown field).
- Translatable fields: `onChange(value, { reason })`; per-field tabs (`fieldKeys`) keep the key they were typed in
  while mounted; `renderCounter` (a host counter; the built-in one gets an id); the editor's `aria-describedby` points at
  the visible counter (`describedBy` in the render args of `TranslatableMarkdown`). "Clear all" keeps keys that name no
  language (not `<language>:<country>:<style>`) and is off while only such keys hold text.
- `useEntityTranslations`: controlled `activeLocale` / `onActiveLocaleChange`; `buildChangedPayload` (`undefined` when
  no non-blank text differs from the last hydration); `mergeTranslated` skips blank incoming texts.
- Pure: `languageTextsOf` / `storeWithLanguageTexts` take `{ editedKeys, keepBlank }`; `languagesOfStore`,
  `translationsChanged`.

`./shell`, `./shell-background`:

- Parts without the frame: `ShellNavDisplayContext`, `ShellNavDisplayProvider` (`ShellSidebar`, `ShellNavList`,
  `ShellNavRail`, `ShellMobileMenu` draw as inside `AppShell`).
- `AppShell`: `mobileMenuHeader` (default `brand`), `navBadgeClassName`, `navChildListClassName`, `navListClassName`,
  `sidebarNavClassName` (`ShellSidebar navClassName`), `navigationLoading` (skeleton rows in the list and the rail),
  `navOpenGroupKeys` / `onNavOpenGroupKeysChange` (controlled open groups, one per level; a route change reports the
  active group), `railFlyoutClassName`, `railGroupPageRow={false}` (the flyout heading links to the group's page),
  `topBarClassName`, `topBarRowClassName`, `leadingCrumbs`, `search`, `canAccessCrumb`, `breadcrumbFoldWidths`,
  `collapsedStorageValues`, `collapseShortcutOptions`. `ShellTopBar` `rowClassName`, `data-*`.
- `AccountMenu` `triggerVariant="avatar"` (no name, no chevron), `contentClassName`, `header` (a node or `false`),
  `itemClassName`, `afterEntries`, entry `before`; `LanguageMenu` `icon`, `iconVisibility="always"` (the icon below
  640 px too; the trigger itself was never hidden), `contentClassName`, `heading`, `renderOption` (also on
  `LanguageMenuSub` / `LanguageMenuItems` where they apply).
- `ShellBreadcrumbs` `leadingCrumbs`, `search`, `canAccessCrumb`, `foldWidths` (custom thresholds through a scoped
  style; the default classes stay); `EntityLabelResult` `node`, `link`, `state` (`data-crumb-state`).
  `useSidebarCollapsed(key, { values })`, `useShellShortcut(key, onPress, { media, ignoreSelector })`.
- `ShaderBackground`: `displacementScale` per axis (`[x, y]`), `displacementZeroMean` (the field's measured mean as
  its centre; off by default, the default look keeps its offset), `displacementImage` (a host image as the field,
  same-origin or CORS), `paused`; `displacementMean`, `NEUTRAL_DISPLACEMENT_CENTER`.
- `./logic` (navigation): `resolveCrumbs` options `leadingCrumbs` (crumbs of kind `text` with `scope: true`, never in
  a document title), `search`, `canAccessCrumb`; `queryCrumbs` on leaves and routes, `crumbOnly`, `crumbLink`,
  `crumbHidden`; `menuNavigation`, `menuNavigationOf`; types `LeadingCrumb`, `QueryCrumb`, `NavigationIconProps`.

`./crons`:

- `CronsScreen`: a status filter (URL key `status`, with "Need attention") and a Cron filter on the global runs list
  (URL key `runsCron`), shown by default (`statusFilter={false}`, `runsCronFilter={false}`); `sort="severity"` (worst
  first; default `name`); `detailsPollingIntervalMs`, `timelinePollingIntervalMs`, `outputPollingIntervalMs` (default
  0); `timeZone="viewer"` with `serverUtcOffsetMinutes` (`CronTimeDisplayProvider`, `useCronTimeFormat`).
  `CronRunsView` `cronOptions`, `cronFilterId`, `onCronFilterChange`. Helpers `sortCrons`, `CRON_STATUS_SEVERITY`,
  `cronStatusRank`, `matchesCronStatusFilter`, `toCronStatusFilter`, `CRON_ATTENTION_STATUSES`,
  `estimateCronServerOffsetMs`, `normalizeCronName`, `isLegacyCronName`.
- A stored command that cannot be scheduled (or is missing from the build) stays read-only in the form with its reason
  and "Pick another command". A name stored before the kebab-case rule saves unchanged and is found in either spelling.
- Fix: the name in the Crons table clips (`data-slot="cron-name"`) instead of running into the schedule column.

`./issues`: `IssuesScreen` `customTrendRange` (`IssuesTrendRangeControl`; URL keys `from` / `to`, at most 31 days),
`environmentLabels`, `headerActions`, `pagination="load-more"`, `eventSummary`; `IssueEventDetails` `summary`
(`IssueEventSummary`) and `copyActions` (Copy stack, copy file:line; on by default). A job's attempt reads "2 of 3" when
the payload has `maxAttempts`. Helpers `toIssuesWindowValue`, `resolveIssuesCustomRange`, `resolveIssuesTrendRange`,
`issueTopFrame`, `issueFileLineOf`, `issueStackText`, `issueEnvironmentLabel`, `ISSUES_CUSTOM_WINDOW`,
`ISSUES_MAX_RANGE_MS`.

`./database`: a 403 shows the server's message; only the schema-write refusal turns writes off until remount
(`DBApplyFailure.schemaWritesDisabled`, `isSchemaWritesDisabledMessage`, `SCHEMA_WRITES_DISABLED_MESSAGE_PATTERN`,
`SchemaDiffScreen isSchemaWritesRefusal`). A failed apply refetches the diff. "Apply all" is off while a diff has no
signature (unsigned diffs are not bulk targets, `isBulkApplicableDiff`); `applyAllWithBlockedDiffs="disable"`. The card
shows the server's `directApplyBlockReason` and a drift mark (`SchemaDiffCard drifted`, `data-drifted`,
`driftedTableNames`).

`./provider`, `./form`, `./primitives`: `AdminUiProvider confirmWithPhrase` (`'package'` or a function: confirmations
with `requirePhrase` bypass a text-only host `confirm`); `ConfirmDialogView` and its types exported.

`./list`: `StatusBadge` carries `data-tone`; the soft surface binds to `--<status>-soft` with the same 15 % fallback,
with or without `theme.css`. This changes the list snapshot by the added `data-tone` attributes only (nothing else).

`./logic`: `ApiQueryResult.refetch` returns `ApiRefetchCall<TData> | void` (new type; the static hooks return an object
with `unwrap()`).

Texts: new keys "Loading navigation"; crons "All Crons", "All statuses", "Search Crons…", "Pick another command",
"%reading% · next runs (your time):", "Started %start% (your time) · %duration%", "Times are in your time zone, converted
from the server clock…", "This build does not have this command; it is kept as stored.", "This command cannot be
scheduled here; it is kept as stored."; issues "%attempt% of %max%", "Copy file and line", "Copy stack", "Custom" /
"From" / "To" (context `trend-window`), "The range must end after it starts and span at most 31 days."; schema diff
"Changed" (context `schema-diff-drift`), "This diff changed since the previous load.", "This apply is not allowed" and
two plural "Apply all" reasons.

## 0.3.2

Optional props for hosts moving their own lists, forms and frames onto the package. Everything is additive: a caller
that sets none of the new props renders and behaves as on 0.3.1 (the list snapshot of 0.1.0-rc.2 and the form actions
snapshot of 0.1.0-rc.5 are unchanged). Two measurement fixes in `SegmentedControl` apply to everyone (see there).

`./translations`, `./logic`:

- `useEntityTranslations({ offeredTabsOnly })`: tabs for the default and the offered locales only; a stored key, region
  or language that is not offered gets no tab and is still kept and sent back. Also `mergeLocaleKeys(…, { offeredOnly })`
  and `mergeLanguageTabs(…, { offeredOnly })`.
- `useEntityTranslations({ tabModel: 'language', editedKeyPerField })`: the edited key is chosen per field (FORMAL, else
  INFORMAL when only that holds text) instead of once per form. Tabs carry `fieldKeys`; `translationFieldKey(tab, value)`
  resolves the key; the tab label and tooltip follow the field.
- `TranslatableLanguageInput`: one text per language plus the field's full store (`texts`, `store`,
  `onChange({ texts, store })`, `languages`, `activeLanguage`, `styleOrder`). Pure helpers `languageEditedKey`,
  `languageTextsOf`, `storeWithLanguageTexts`, `languageFieldTabs`, `translationKeyOf`, `DEFAULT_STYLE_ORDER`.
- Translatable fields: `autoGenerateDisabledReason` (the AI action off with a tooltip and screen-reader reason,
  independent of `disabled`), `autoGenerateVariant`, `autoGenerateSlot`; `showCounterFrom` (the counter appears from a
  threshold), `announceOverLimit` (a polite live region, once per crossing); `clearOtherLanguages` ("Clear other
  languages", asks first), `clearLabelVisible` (the clear action with its text), `showEditingLanguage` ("Editing: …").

`./list`, `./logic`:

- Range selection: `useRowSelection({ rangeSelection })` selects from the anchor to a Shift-clicked row;
  `anchorKey`, `setAnchorKey`, `setRangeSelected`, `keysBetween`; `setItemSelected` takes the click's modifiers
  (`SelectionModifiers`), which `EntityListTable` now passes.
- `EntityListTable` (and `EntityListBody`): `selectionHitArea="cell"`, `fillWidth` (a filler track for tables of fixed
  and content tracks, before trailing end pins), `stickyHeader="page"` (tables with tracks: the header sticks to the
  page while the body scrolls sideways and follows it), `markUnsortedHeaders` (`aria-sort="none"`), `rowHover="action"`;
  columns take `headerClassName` and `cellClassName`; `emptyIcon` on every list view. Body rows are memoised and resolve
  their row action once per item (keep `columns` and `rowAction` stable).
- `EntityListBulkBar`: per action `variant: 'destructive'`, `translate: false`, `countClassName`, `className`,
  `choicesClassName`; `confirm.cancelLabel`; Delete takes `deleteDisabled`, `deleteHint`, `deleteConfirm`; `countLive`.
- `FilterToggleButton`: `aria-label`, `badgeClassName`, `badgeInvertWhenOpen`, `data-*`; `ClearFiltersButton`: `data-*`.

`./primitives`:

- `SegmentedControl`: `tone="current"` (track and indicator from the surrounding text colour), `indicatorClassName`,
  `tooltipClassName`, an option's `tooltip`; `dragPreview="continuous"`, `dragFrom="selected"`, `dragCursor`, the root's
  `data-dragging`; options carry `data-highlighted`; tokens `--segmented-control-held-duration` /
  `--segmented-control-held-easing` time the press scale. Fixes: the overflow test measures the options (a pressed,
  swollen indicator no longer leaves `data-overflowing` set), and a single option's size change re-measures.
- `DialogContent`: `overlayProps`.

`./form`: `FormDialog` takes `data-*` (on the content), `footerStart`, `result` with `closeLabel` (the outcome replaces
fields and actions, one Close button), `noValidate`, `isolateEvents` (clicks inside the dialog and on its overlay stop
at the dialog).

`./shell`, `./shell-background`:

- `AppShell`: `navRowClassName`, `navRailRowClassName`, `childIconsInList`, `menuButtonClassName`,
  `mobileMenuClassName`, `mobileMenuHeaderClassName`, `style`, `contentStyle`, `contentAttributes`, `data-*` on the root,
  `onCollapsedChange`, `markDocumentCollapsed`. `ShellMobileMenu` `headerClassName`.
- `AccountMenu`: `avatar`, `avatarClassName`, `beforeEntries`; `AccountAvatar` `icon`; `AccountSummary` `avatar`,
  `avatarClassName`. `LanguageMenu` `triggerAriaLabel`, `LanguageMenuSub` `triggerLabel`.
- `ShellDocumentTitle` (and `documentTitle`): `formatTitle`, `reassert`.
- `ShaderBackground`: `displacementScale`, `displacementCells`, `blob1Opacity`, `blob2Opacity` (`ShaderLook`).

Texts: new keys "Clear other languages", "Clear the other languages?", "This removes the text of every language except
%language%. It is gone once you save.", "Editing: %language%", "Close" (context `form-dialog`).

## 0.3.1

Carries the 0.2.2 and 0.2.3 changes (workers screens, app translations, `rowKeyboardActivation`, the translation
helpers; see their sections below) into the 0.3 line, and applies their defaults to the screens new in 0.3.0. The list
snapshot (0.1.0-rc.2) and the form actions snapshot (0.1.0-rc.5) are unchanged.

`./issues`, `./crons`, `./database`:

- Tooltips instead of native titles, as on the workers screens: truncated values (an entry point, an entity class, a
  command, an output line, a description) and the exact time of a next run open the package tooltip on hover,
  keyboard focus and tap; a disabled action (resolve, ignore, reopen, apply, apply selected, apply all, run now, the
  on / off switch, edit, delete) shows its reason as a tooltip on a wrapper that is a tab stop while disabled, and as
  screen-reader text. The issue flags (regression, new) explain themselves in a tooltip; "Approximate" and the 24-hour
  success rate moved from every cell to the column header. The bars of a Cron's run strip and the cells of the
  timeline share one tooltip per strip or timeline (pointer and tap; their accessible names stay). Status badges and
  `AddEntityButton` keep their titles.
- Rows open by keyboard: the issues list, the Crons table and the runs table pass `rowKeyboardActivation` (rows are
  tab stops, Enter / Space opens the drawer).

`./workers`: `WorkerHint` is drawn by an internal shared hint; its markup is unchanged.

## 0.3.0

Three new screen entries on Core's admin traits, and status text roles. A host that sets none of the new roles renders
as before (the list snapshot of 0.1.0-rc.2 and the form actions snapshot of 0.1.0-rc.5 are unchanged); the light status
exceptions of the contrast check are gone, so a host whose status colours fail as text sets the text roles (or writes
its own exceptions).

New entries (mgamadeus/ddd **3.35.1** or later; each follows `./workers`: `createXApi({ baseApi, apiPrefix })`
injects its operations into the host's RTK Query api, `createStaticXApi` answers fixed payloads, links through the
provider's link component, writes under `WriteAccessProvider`, confirmations through `useConfirm`, charts as SVG drawn
by the entry):

- `./issues`: the screen of Core's issues registry (`IssuesControllerTrait`, mgamadeus/ddd 3.35.1 or later).
  `createIssuesApi({ baseApi, apiPrefix })` injects six operations into the host's RTK Query api (tag `AdminUiIssues`;
  resolve, ignore and reopen invalidate the list and the details) and returns the hooks; `createStaticIssuesApi`
  answers fixed payloads (`showcaseIssuesData` in `./showcase`). `IssuesScreen`: environment switch with "All", status
  tabs with their counts, search, section and release filters, the trend window, the page and the open group in the URL
  (optional `urlStateAdapter` / `drawerUrlAdapter`), the registry health (a stalled job makes an empty list "unknown"),
  the trend of the same selection as SVG bars with its notes (step, sum of groups, lower bound, `trendError`), the
  groups last seen first with new / regression flags, 50 per page. `IssueGroupDrawer`: facts, the group's trend,
  where it happens, the last occurrences (`IssueEventDetails`: frames with code context, framework frames folded,
  resolved client frames, raw stack, causes, request, console command, the failed job, client and breadcrumbs),
  `eventsError`, "Open in log backend", "Copy for agent", and `IssueGroupStatusActions` (Resolve / Ignore / Reopen,
  write access; the returned group replaces the row). Also exported: `IssuesTrendBars`, `IssuesTrendCard`,
  `IssuesWindowSwitch`, `IssueFrameList`, `IssueCodeContext`, `IssueCauses`, `IssueWorkerContext`, `IssueDetailBlock`,
  `IssueGroupFlags`, `ISSUE_GROUP_STATUS`, `ISSUE_SECTION_OPTIONS`, the pure helpers (`issueGroupKey`,
  `parseIssueGroupKey`, `resolveIssuesWindow`, `trendBarsOf`, `issueFrameViewsOf`, `segmentIssueFrames`,
  `codeContextRows`, …) and the payload types.
- `./database`: the schema diff screen of Core's `DatabaseModelsControllerTrait` (mgamadeus/ddd 3.35.1 or later).
  `createDatabaseApi({ baseApi, apiPrefix })` injects six operations (tag `AdminUiDatabase`; the three text routes with
  `responseHandler: 'text'`; the applies invalidate nothing, their answer replaces the diff) and returns the hooks;
  `createStaticDatabaseApi(data)` answers fixed payloads (`showcaseDatabaseData`). `SchemaDiffScreen`: counts per
  severity, one `SchemaDiffCard` per table (change type, severity, size and rows, summary per aspect, entity class,
  folded per-aspect changes with the changed attributes and the statements in execution order), Apply per table,
  "Apply selected" and "Apply all" with typed-phrase confirmations, the signature of every shown diff on every apply,
  notices for a signature mismatch (reload), a busy apply lock and a refused apply, a blocked table without any Apply
  action (thresholds, copy-forcing operations, the online-schema-change path), "Schema matches", the 403 of disabled
  schema writes switching every write off, the foreign key checks switch. `GeneratedCodePanel` / `CodeBlock`: the
  SQL of every table, the model code of every entity or of one, on demand, with copy and download. Status maps
  `DB_TABLE_CHANGE_TYPE`, `DB_DIFF_SEVERITY`; helpers `diffSummary`, `countDiffSeverities`, `formatTableSize`,
  `classifyApplyFailure`, `expectedSignaturesOf`, …; the payload types.
- `./crons`: the Crons screen of Core's `CronsControllerTrait` (mgamadeus/ddd 3.35.1 or later).
  `createCronsApi({ baseApi, apiPrefix })` injects the thirteen operations into the host's RTK Query api (tag
  `AdminUiCrons`; create posts to the prefix itself, an update sends only the changed fields) and returns the hooks;
  `createStaticCronsApi` answers fixed payloads (`showcaseCronsData`). `CronsScreen`: the runner's summary as tiles,
  the banner when every active Cron is overdue (the runner does not tick), the Crons table (status, schedule in words
  beside the expression, command, the next run counted down against the server's clock, the last run, the newest 30
  runs as a strip drawn right to left, the 24-hour success rate, Run now / on-off / Edit / Delete), the details drawer
  (definition, next 5 slots, 14-day stats, the durations of the last 100 ended runs, its runs), the runs view (result
  tabs, paged by the total, a run's full output in a dialog) with the timeline heatmap (24 h / 3 d / 7 d), the create
  and edit form (schedulable commands only, composed command line, schedule presets and live preview, 400 field errors
  on their fields). Run now queues (the row says so) and is not offered for a paused, running or missing-command Cron;
  a 409 shows the server's message and keeps Run now off for a minute; delete asks for the Cron's name. Parts,
  `useCronActions`, `useServerClock`, the status maps `CRON_STATUS` and `CRON_EXECUTION_RESULT`, and the pure helpers
  (`describeCronSchedule`, `cronNextRunState`, `changedCronFields`, `formatCronDuration`, …) are exported.

Status text and soft surfaces:

- Optional colour roles `--success-text`, `--warning-text`, `--destructive-text`, `--info-text` (status as text) and
  `--success-soft`, `--warning-soft`, `--destructive-soft`, `--info-soft` (the badge surfaces). `theme.css` binds them:
  `text-success` … read `var(--success-text, var(--success))` (Tailwind's `--text-color-*` namespace), the four 15 %
  badge tints read `var(--success-soft, color-mix(in oklab, var(--success) 15%, transparent))` — the fallbacks are the
  values Tailwind drew before, so StatusBadge, StatusCallout, tone rows, DeltaText and field errors render the same DOM
  and the same colours when a host sets nothing (checked in the consumer run: computed colours with the roles unset
  equal the 0.2.1 values). A host with its own binding points the same utilities at the roles.
- `tokens.json`: the eight roles (`required: false`, `fallback`); the contrast pairs test each text role on `card`, on
  `background` and on its soft surface over a card (12 pairs instead of the five status pairs); `contrast.exceptions`
  is empty.
- `ddd-admin-ui-check-contrast`: an undeclared optional role is evaluated by its fallback (named in the output);
  `color-mix(in <space>, <colour> NN%, transparent)` is understood; a translucent background of a pair with `base` is
  composited over that base.
- `ddd-admin-ui-check-tokens`: names an optional role the host declares but no rule reads.
- The fixture app sets light text roles (`#166534`, `#92400e`, `#b91c1c`, `#0369a1`; dark: the status colours) and
  passes the gated contrast check without exceptions.

Injected apis (`./logic`):

- `InjectedRequest.responseHandler` (`'text'` for a `text/plain` answer, passed on to the base query).
- `staticQueryFailure(error)`: a failed answer of `staticQueryHook`; `staticQueryHook` answers nothing while `skip` is
  set, as RTK Query does.

Checks: server renders of the three entries (`test:render`), a browser run on RTK Query for them
(`browser-operations.mjs`: filters, drawers, typed-phrase confirmations, the 403 and 409 states, 390 px on a 6x
throttled CPU), and the showcase 390 px check on a throttled CPU (after a resize and on a fresh load).

## 0.2.3

The app translations screen gains the host slots and list features hosts kept their own list for, and the key drawer
the value handling. Additive: hosts that pass nothing new get the screen with the new features below (a row number,
sortable id and key, cards below `md`, a delete per row, compact values, the generation confirmation); the list
snapshot (0.1.0-rc.2) and the form actions snapshot (0.1.0-rc.5) are unchanged.

`./translations`:

- `AppTranslationsScreen` host slots: `headerActions`, `moreActions` (the overflow menu), `toolbarTrailing`, `columns`
  (add, reorder or replace the package's), `extraFilters` with `extraActiveFilterCount` and `onClearExtraFilters`,
  `renderCard`, `displayMode` / `onDisplayModeChange` (a view toggle now sits in the toolbar), `useListQuery` (wrap or
  replace the list query).
- List: sorting by id (default newest first) and key (`sort` in the URL), the row number (`showRowIndex`, default
  true), the package's card below `md` and in the card view, a delete per row (asks first), the first four values with
  "+N" (`valuesPreviewCount`), a country code next to a value with a country; "Clear filters" keeps the toolbar
  search; the empty state ("No translation keys found") and the no-results state ("No keys match your search") each
  have their own sentence and an "Add key" action.
- Bulk delete continues past a failure and summarises deleted / failed / skipped keys (`runSequentialWithSummary`), or
  makes one request through the application's endpoint: `createTranslationsApi({ …, bulkDelete: true | { path,
  method, body } })` adds `useBulkDeleteAppTranslationKeysMutation` (`buildAppTranslationKeysBulkDeleteRequest`;
  the static api with `bulkDeleteAppTranslationKeys`).
- Drawer: the key is required (marker and message; Save is no longer disabled while it is empty); an empty template or
  hint is sent as `null`, the hint trimmed (`toAppTranslationKeyBody`); a "Delete key" button; values show and take a
  country (the language's active locales; "Every country" = none), offer only the language's writing styles, cannot be
  saved with an empty text, count for the unsaved-changes question (Cancel, ✕, Esc), and get a search, style and
  context filter and an order from two values on; the add form offers only languages and combinations the key lacks.
- `TranslationCompleteness`: the generation per locale and style asks the cost estimate first (`previewOnly`) and runs
  after a confirmation (`confirmGeneration`, default true), and is offered only for the styles the locale's language
  supports; the toast names the style ("Formal"), not the enum.
- URL names: `drawerEditKey`, `drawerCreateKey`, `urlParamNames` (e.g. `{ id: 'keyId' }`; `renameUrlStateKeys`).
- Shared cache entries: `buildAppTranslationKeysListArgs`, `buildAppTranslationKeysFilter`, `appTranslationKeysOrderBy`,
  `APP_TRANSLATION_KEYS_PAGE_SIZE`, `APP_TRANSLATION_KEY_FILTER_KEYS`, `APP_TRANSLATION_KEY_SORT_KEYS`,
  `DEFAULT_APP_TRANSLATION_KEY_SORT`, `CONTENT_LOCALES_ARG`, `ACTIVE_LANGUAGES_ARG`, `ACTIVE_LOCALES_WITH_COUNTRIES_ARG`,
  `APP_TRANSLATIONS_LANGUAGES_ARG`, `useActiveLocales` (the rows of `useContentLocales`' request). The cache tags stay
  exported (`APP_TRANSLATIONS_TAG`, `LANGUAGES_TAG`, `LOCALES_TAG`).
- Value helpers: `supportedWritingStylesOf`, `appTranslationValueCombination`, `toCountryCodeMap`,
  `appTranslationValueCountryCode`, `filterAppTranslationValues`, `sortAppTranslationValuesBy`, `writingStyleLabel`.
- The static api answers `generateAppTranslations` when given (the preview).

`./list`: `emptyAction` on `EntityListBody`, `EntityListTable` and `EntityListGrid`: one action under the empty and the
no-results state.

Texts: new keys `+%count% more`, `Show fewer`, `A value needs a text; delete it instead.`, `Add key`, `Delete key`,
`Delete the key %key%`, `Delete the key “%key%”?`, `The key and all its values are deleted. This cannot be undone.`,
`Key deleted`, `Failed to delete key`, `Deleting` (context `bulk-progress`), `Deleted` (context `bulk-done`), `key` /
`keys` (context `translation-key-noun`), `Enter the key.`, `Country of the new translation`, `Every country`,
`Every style`, `Singular and plural`, `Writing style`, `Context` (context `translation-value`), `Order` (context
`translation-values`), `Language A–Z`, `Language Z–A`, `Oldest first`, `Newest first`, `Search values…`,
`Search the values of this key`, `No value matches.`, `No keys match your search`,
`The key already has a value for this language, country, style and context.`,
`Generate the missing %style% values for %locale%?`, `Generate` (context `action`), `# key(s) is/are missing.`,
`About # AI request(s).`, `The number of missing keys is not known.`, `The generation runs in the background.`.
Removed: `# key(s) deleted` (the bulk delete's summary is the standard bulk summary now).

## 0.2.2

The workers screens gain what hosts kept their own screens for (synced charts, readouts, keyboard rows, tooltips,
slots, payload windows), the app translations list gets a keyboard path to a key, and the translation helpers cover
several entities and host import kinds. Everything is additive: a caller that passes none of the new props keeps its
behaviour, except where a point below says the screen now shows something else. The list snapshot (0.1.0-rc.2) and the
form actions snapshot (0.1.0-rc.5) are unchanged.

`./workers`:

- Charts: `WorkerChartSyncGroup` shares the hovered step between the time charts below it (the history charts of the
  overview and the five charts of a transport are each one group; `WorkerTimeChart sync={false}` leaves a group).
  `WorkerTimeChart.ticks` takes a tick generator: `countTicks` (whole-number steps, the new default: no 0.25 / 0.5 /
  2.5 on count axes), `durationTicks` (round time units; the duration and wait charts use it), or the host's own;
  `niceTicks(maximum, count, { integer })`, `DURATION_TICK_STEPS_MS`, `WorkerTickGenerator`.
- `WorkerSparkline` reads one step on pointing (value, what it counts, the step's start and end) in the package
  tooltip; `stepSeconds`, `formatValue`, `readout` (default true). The sparkline is wrapped in a
  `data-slot="worker-sparkline"` element.
- Transports table: a row opens its transport by pointer or keyboard (rows are tab stops, Enter / Space), following the
  row's link through the link component; `onOpenTransport` replaces that. The sparkline column header follows
  `sequenceWindowSeconds`; `stepSeconds`, `liveProcesses` (the restart follow-up per row).
- Tooltips instead of native titles (hover, keyboard focus, tap; line breaks kept), through the new `WorkerHint`: the
  last error of a transport and of a message class (time, class and message on lines of their own), the error of a
  message run, the uncounted queue (with its state code), "above range", the process range, the inferred stop reason,
  the timeline lanes and the restart button's disabled reason (also as screen-reader text).
- Process timeline: every lane is a tab stop with its details (state word, full host and pid, start and end, "(last
  heartbeat)" for a lost process, counts, the current message, the stop reason); the axis has three labels (the middle
  one from `sm`) and the date when the span crosses a day.
- Monitoring off: the live panel shows "?" and "monitoring is off" for workers and messages in work, the "In work now"
  tile says "not measured", the process range shows the configured range (`WorkerProcessRange.monitoringEnabled`,
  `WorkersLivePanel.monitoringEnabled`), the banner names the setting (`Common.Workers enabled (WORKERS_ENABLED=1)`),
  and the transport page disables its restart (`WorkerTransportScreen.monitoringEnabled`; by default read from the
  overview query, one request shared with the overview's cache entry).
- `WorkersLivePanel.totals`: the header line uses the backend's totals (the overview screen passes them), "waiting
  messages unknown" when not every queue was counted; the worker counts are left out while the monitoring is off.
- Window labels from the payload: the throughput columns are the payload's windows (Core's four by default, their ids
  unchanged), the per-worker rate uses `recentWindowSeconds` (`WorkersThroughputTable.recentWindowSeconds`), the drain
  estimate the shortest window (its window in a tooltip), the tile hints `sequenceWindowSeconds`.
- Numbers in the UI language: durations, memory, rates and the failed share use its decimal separator
  (`4,2 s` in German); the unit symbols stay. `formatRate`, `formatPercentNumber`, `formatWindowLength`,
  `windowHeaderText`, `inWindowText`, `throughputWindowSeconds`.
- `WorkerRestartButton.liveProcesses`: the result follows each asked process against the live list ("stopped" /
  "waiting to stop", "n of m stopped"); the screens pass it (header, table rows, transport page). The toast is sent
  only when a process was asked; a restart of one transport without a process names it. The restart request now also
  invalidates the history and the message runs (`HISTORY`, `RUNS`), not only `LIVE`.
- `WorkersOverviewScreen`: a refresh button in the header (`showRefreshButton`, default true), `headerActions`, a
  warning with the time of the shown data when a refresh fails, `renderSection(id, section)` (`status`, `live`,
  `throughput`, `history`, `transports`, `loops`), `linkComponent`, `onOpenTransport`. The live description names the
  refresh interval; the history texts name the transports that had a worker and the messages finished in the window.
- `WorkerTransportScreen`: `headerActions`, `renderSection` (`facts`, `history`, `messageClasses`, `liveProcesses`,
  `runs`, `processes`), `linkComponent`, `monitoringEnabled`. New exports: `WorkerTransportFacts`,
  `workerTransportDefinitionText`, `WORKER_TRANSPORT_TABS`, the section id and renderer types.
- Message classes are sorted by finished count (`sortMessageClasses`); the outcome and process filters have an explicit
  "All" chip; a runs or processes list that reached its 500-row cap says so; an unknown state, outcome or display state
  shows as itself in a neutral badge instead of a dash (`rawStatusValue`); the "Other" series keeps a step without any
  reading as a gap (`sumPoints`); the process range turns to the warning colour above the maximum; the throughput
  chart is empty only without finished and redelivered messages; a loop interval that is no whole minute is exact.

`./list`: `EntityListTable` / `EntityListBody` `rowKeyboardActivation` (opt-in): rows with a `rowAction` are tab stops,
Enter or Space runs the action.

`./logic`: a nested `WriteAccessProvider` that denies with a `reason` adds it to an outer denial without one (it still
never widens).

`./translations`:

- `AppTranslationsScreen`: the key is a link to its drawer (`?edit=<id>`, or `keyHref(key)`): a plain click opens the
  drawer in place, a modified click a new tab; rows are tab stops (Enter / Space opens the key).
- `useEntitiesTranslator`: several drafts in one `translateEntities` request per locale, one translations store per
  draft (`EntitiesTranslator`, `EntitiesTranslationRequest`). `TranslatableEntityPayload.objectType` accepts `null`.
- `ConfigImportCard` / `useConfigImport`: any `kind` with the host's `operation` (answers the imported count) and
  translated `texts` (`ConfigImportTexts`, `ConfigImportOptions`), e.g. countries.
- Languages / Locales: the header import button describes what it imports (its title); the writing-styles select
  carries the write-access reason.

Texts: new keys `%minutes% min`, `%percent% % of the last %window%`, `%stopped% of %asked% stopped`,
`(last heartbeat)`, `All`, `At the rate of the last %window%`, `Last %window%`, `Last error %time%`,
`No message finished in the last %window% and every queue is empty.`,
`No worker process of %transport% is running right now: nothing to restart.`, `Now: %messageClass%`, `Refresh now`,
`Refreshed every %seconds% s.`, `Setting: %setting%.`, `Showing the data of %time%.`, `Showing the last data that
loaded.`, `Showing the newest %count%. Narrow the filter to reach older ones.`, `The worker overview could not be
refreshed.`, `every %duration%`, `in the last %window%`, `last %window%`, `monitoring is off`,
`nothing finished in %window%`, `pid %pid%`, `stopped` (context `worker-restart`), `waiting messages unknown`,
`waiting to stop`, the plurals `# transport(s) had a worker in this window` and `# message(s) finished in this window`,
and for the import of a host kind `Import from the configuration`, `Import from the configuration?`,
`Creates or updates every configured row, matched by its key.`, `No import operation for “%kind%”.`,
`Imported # row(s) from the configuration`. Changed: `Last error %time%: %message%` became `Last error %time%` (the
class and the message follow on their own lines).

## 0.2.1

The showcase no longer widens the page at phone width; 0.2.0 was tagged but not published, so 0.2.1 is the first
release of the 0.2.0 content.

- `SegmentedControl`: a track that turns wider than its container scrolls inside itself from the same frame on
  (`data-overflowing`, set by the resize observer before the paint). Before, the scrolling waited for React's next
  render, and until then the options spilled out of the track: after a resize to phone width on a slow device the page
  scrolled sideways.
- Showcase: every sample row and every section scrolls a wider specimen inside itself (`min-w-0 overflow-x-auto`), never
  the page; the samples carry `data-showcase-sample`, the section contents `data-showcase-section-content`.
- Consumer check: when the showcase widens the page at 390 px, the check prints the widest elements past the viewport
  with their section, sample, widths and the container they spill from.

## 0.2.0

All additions below are optional props, new exports or new entries: a caller that uses none of them renders the same
DOM (the list snapshot of 0.1.0-rc.2 and the form actions snapshot of 0.1.0-rc.5 are unchanged).

New entries:

- `./data`: `MetricTile` (label, value, icon, delta, hint, sparkline slot, `isLoading` skeleton, `compact`),
  `MetricTileSkeleton`, `MetricGrid`, `DeltaText` (signed change in the UI language; `preference` higher / lower /
  none; `format` number / percent / explicit `Intl.NumberFormatOptions`; arrow, sign and a hidden word), `NoteList`, and
  `resolveDelta`, `relativeChange`, `deltaDirectionOf`, `deltaToneOf`.
- `./markdown` (optional peers `@uiw/react-md-editor` ^4.1.0 and `rehype-sanitize` ^6.0.0, imported after hydration,
  never from another entry): `MarkdownEditor`, `MarkdownPreview`, `renderMarkdownEditor(options)` for the
  `renderEditor` slot and `AdminUiProvider.renderMarkdownEditor`, `MARKDOWN_ROW_HEIGHT`, `loadMarkdownLibrary`,
  `useMarkdownLibrary`, `extendMarkdownSanitizeSchema`, `MARKDOWN_IMAGE_ATTRIBUTES`, `remarkLineBreaks`. The preview is
  sanitised (raw HTML parsed, then GitHub's rules plus images; a single newline is a line break); the editor follows the
  nearest `.dark` ancestor; the server draws a skeleton; a failed load falls back to a plain text area.
- `./workers`: the screens of Core's worker monitoring (`WorkersControllerTrait`, mgamadeus/ddd 3.23.1 or
  later). `createWorkersApi({ baseApi, apiPrefix })` injects the six operations into the host's RTK Query api (tag
  `AdminUiWorkers`; the restart request invalidates the live reads) and returns the hooks. `WorkersOverviewScreen`:
  totals as tiles with sparklines, the monitoring-off and sampler banners, the live row per transport with its
  processes, the throughput table per window, the history of every transport over a window switch (1 h – 14 d), the
  transports table by state severity, the loops, the restart of all workers (confirmed). `WorkerTransportScreen`:
  facts, five charts (queue, workers with the configured range, throughput, duration and wait with a logarithmic axis
  when the maximum dwarfs the average), message classes, live processes, and the tabs Message runs and Processes (with
  a lifetime timeline). Their parts are exported, with the status maps `WORKER_TRANSPORT_STATE`,
  `WORKER_PROCESS_STATE`, `WORKER_MESSAGE_OUTCOME` and the payload types. Charts are SVG drawn by the entry (no chart
  library, no optional peer); a step without a reading is a gap, never a 0.
- `./shell`: the application frame and its navigation, mechanism in the package, content from the host.
  - `AppShell` (type `AppShellProps`): fixed top bar (`ShellTopBar`: banner, menu button, `brand`, `topBarStart`, the
    breadcrumbs, `topBarEnd`; frosted once the page scrolls, `data-shell-scrolled`), fixed sidebar from `lg`
    (`ShellSidebar`: `<nav>` landmark, nested groups as disclosure buttons with one open group per level, the current
    entry `aria-current="page"`, badges, lock marks, external marks; `sidebarHeader`, `sidebarRailHeader`,
    `sidebarFooter`), the icon rail (`ShellNavRail`: groups as flyout menus, tooltips) toggled by the foot row and `[`
    (`useShellShortcut`; not while typing, in a dialog or menu, or below `lg`), remembered in localStorage per
    `collapsedStorageKey` (`useSidebarCollapsed`, applied right after hydration, followed across tabs), the mobile menu
    below `lg` (`ShellMenuButton`, `ShellMobileMenu`: a sheet from the inline-start edge, closes on a followed link or
    a route change), the content frame (`<main>` behind a "Skip to content" link), an optional `background` and
    `documentTitle`.
  - `ShellBreadcrumbs`: the crumbs of the current path from the same navigation; entity names through the host's
    `useEntityLabel` hook (types `UseEntityLabel`, `EntityLabelRequest`, `EntityLabelResult`); the middle folds into an
    ellipsis menu with the full path on narrow trails (container queries).
  - `ShellDocumentTitle`: keeps `document.title` on the page's name (`Details · Blue widget · Admin`).
  - `AccountMenu` (name, description, avatar or initials, entries as links or actions, `children`, a `fallback`
    without a session), `AccountAvatar`, `AccountSummary`; `LanguageMenu` (languages with native names in their own
    `lang`, the current one checked, `onChange`, `isPending`, `note`), `LanguageMenuItems`, `LanguageMenuSub`.
  - `ShellNavigationProvider` / `ShellNavigationContext` / `useShellNavigation`: breadcrumbs and title without the
    frame. Logical sides throughout (RTL with Radix's `Direction.Provider`).
- `./shell-background`: `ShaderBackground`, an animated WebGL background (two soft blobs over the base
  colour, generated displacement, a quarter resolution at 20 fps, held when hidden or idle), loaded lazily; nothing
  without WebGL or with reduced motion. Colours from `--shell-background-base`, `--shell-background-blob-1`,
  `--shell-background-blob-2` (falling back to `--background`, `--brand-light`, `--accent`); `tint`,
  `tintShaderPalette`.
- `./design-studio`: `designStudioComponents`, the `components` of `@mgamadeus/ddd-design-studio`'s provider
  (studio 0.7.x), every slot mapped to the block of the same name; typed against `DesignStudioComponentsContract`, a
  structural copy of the studio's slot types, so the entry neither imports the studio nor depends on it. Checks: a type
  test (exactly the contract's slots), a server render of every slot (`test:render`), and the map assigned to the
  published studio 0.7.3 type in a consumer.
- `ddd-admin-ui-check-contrast <css> [tokens.json]` (bin): WCAG 2.x contrast of the pairs `tokens.json` declares
  (`contrast.pairs`, 4.5 for text, 3 for large text and UI parts; `role/NN` backgrounds), light and dark; fails on a pair
  below its minimum that no exception list names, and on a value it cannot compute (unless `--allow-unevaluated`).
  `--exceptions <file.json>` adds a host's written exceptions (same entry format) to the package's. The package lists
  the five light status pairs (`success` on `card`; `success`, `warning`, `destructive`, `info` on their 15 % tints) as
  exceptions: status colours used as text or on their tint, themed by the host, until an emphasis role exists. Gated in
  the consumer runs (CI and release) on the fixture app's built CSS, whose dark `--primary` moved from `#3b82f6` to
  `#3472d8` (white on it: 3.68:1 → 4.62:1).

Lists:

- `FilterDateRange presets` (`true` or the host's list; `preset` / `onPresetChange`, `onRangeChange`, `today`): all
  time, today, last 7 days, last 30 days, custom on a `SegmentedControl`; a preset writes the same `YYYY-MM-DD` bounds as
  typed dates, so "Clear filters" is "All time" again; the resolved range shows next to the label; custom reveals the two
  fields without a second visible label. Pure helpers in `./logic`: `DEFAULT_DATE_RANGE_PRESETS`,
  `resolveDateRangePreset`, `dateRangePresetOf`, `addCalendarDays`, `localToday`, `CUSTOM_DATE_RANGE_PRESET` (types
  `DateRange`, `DateRangePreset`).
- Bulk runs with skipped rows: a run of `runSequential` / `runSequentialWithSummary` returns `skipSequential(reason?)`
  for a row it leaves alone; the outcome gains `skipped`, the toast reads `Deleted 3 of 5 tracks · 2 skipped` (clauses
  per reason through `skipReasons`). `bulkSummaryText`, `bulkOutcomeCounts`, `summarizeSkipReasons` for bulk endpoints
  (types `BulkOutcomeCounts`, `SequentialSkip`, `SequentialSkipMark`).
- Column factories in `./list`: `textColumn`, `numberColumn`, `moneyColumn` (currency required), `dateColumn`,
  `booleanColumn`, `imageColumn`, `idColumn`, `statusColumn`, `actionsColumn` (type `ColumnFactoryOptions`); each
  returns an `EntityListColumn`, display id, sort key and filter are separate, formats explicit.
- `EntityListColumn.width: 'content'`: a track as wide as its widest cell (`max-content`, measured after hydration),
  also among pinned columns (`actionsColumn` uses it with `pin: 'end'`). `isContentTrack`, `listTrackLayoutTemplate`
  in `./logic`.
- `EntityListBody tableBreakpoint` and `EntityListViewToggle tableBreakpoint`: `md` (default), `lg`, `always` (type
  `ListTableBreakpoint`).
- `EntityListBulkBar`: an action with `choices` opens a menu (`choicesLabel`, `onChoose`; `onClick` is optional now),
  `confirm` asks through `useConfirm()` with the count filled in (`%count%`, ICU plurals), `hint` shows a tooltip (also
  on a disabled action), `moreOnServer` notes that only the loaded rows are selected (types
  `EntityListBulkActionChoice`, `EntityListBulkActionConfirm`).
- `FilterToggleButton`, `FilterCountBadge`, `ClearFiltersButton`: the toolbar's controls for a host's own filter row or
  sheet (the toolbar renders them, same DOM).
- `Combobox translate` and `ComboboxOption.translate` (also the group heading), `QuickFilterPills translate` and
  `QuickFilterOption.translate`: `false` for texts from the server.
- `DateCell locale` (default: the provider's `formatLocale`, else the UI language); `formatDate`, `formatDateTime`,
  `formatRelativeTime`, `uiDateTimeFormat`, `uiRelativeTimeFormat` take an optional locale. `ImageCell bordered`,
  `objectFit`, `imageClassName`.
- `EntityListEmpty clearSearchSize` (the built-in "Clear search" is `sm`, `xs` when compact).

Primitives:

- `SegmentedControl`: `heightOf: 'option'` (the option carries the height, the track adds its padding),
  `coarsePointer: 'grow'` (44 px options and an 8 px gap on touch, `--segmented-control-coarse-option-height`,
  `--segmented-control-coarse-gap`), `badgeStyle: 'unstyled'` (also per option; there a falsy badge renders nothing),
  `translate: false` (the `aria-label` and the option texts as given), `style` on the root, `pressFeedback`
  (`--segmented-control-held-scale`). The indicator takes the selected option's box, so a host track padding insets it
  like the options. Optional variables, unset by default: `--segmented-control-easing`,
  `--segmented-control-option-duration`, `--segmented-control-option-easing`, `--segmented-control-track-duration`,
  `--segmented-control-track-easing`. Measured in headless Chromium against an earlier host control in seven call-site
  shapes (fine and coarse pointer): track, indicator and option geometry, timings and widths equal.
- `./primitives`: `PathnameProvider`, `PathnameContext`, `useCurrentPathname`, `useBrowserPathname`, type
  `UsePathname`. `AdminUiProvider.usePathname` sets the pathname hook of every block; `./next` ships
  `useNextPathname`. Without it: `location.pathname` after hydration.

Pages, forms, media, translations:

- `RouteError` (`onRetry`, optional `onReport` with its own pending / sent / failed state, `title`, `description`,
  `detail`, `variant`) and `RouteLoading` (`list`, `detail`, `form`; `rows`, `inset`) in `./page`.
- `./page`: `MaintenanceActionCard` — a maintenance action with its run button (write access applies), pending state
  and the outcome of the last run.
- `ColorValueField` in `./form`: an explicit `format` (`hex`, `hex-alpha`), `letterCase`, presets, `clearable`; typed
  text is normalised on blur and refused when it is not a colour of that format. `parseHexColor`, `formatHexColor`,
  `normalizeColorValue` in `./logic` (types `ColorValueFormat`, `RgbaValue`).
- `FormDrawer modal={false}` (with `nonModalFrom`, `nonModalClassName`): beside the page from `md` up, no overlay, the
  page stays clickable, a click outside never closes it; below that the modal drawer. `useMediaQuery`,
  `BREAKPOINT_QUERIES` in `./logic`.
- `ImageCropDialog` in `./media` (types `ImageCropDialogProps`, `ImageCropResult`): one picked image, aspect choices
  (free, ratio, round), move, resize, wheel and pinch zoom, arrows and +/− on the focused frame; Apply answers the
  cropped and normalised blob, "Use original" the untouched file, Cancel `onCancel`; a corrupt file shows an error.
  `normalizeImage`, `decodeImage`, `renderNormalizedImage`, `ImageNormalizeError` / `isImageNormalizeError` (`code`
  `decode`, `too-large`, `encode`, `unsupported`) in `./logic`: EXIF orientation, crop, round clip, size limits without
  upscaling, alpha kept, an optional `runInWorker` adapter with a main-thread fallback; the crop geometry
  (`initialCrop`, `moveCrop`, `resizeCrop`, `zoomCrop`, `planImageNormalization`, …) too. Upload, validation and presets
  stay with the host.
- Translatable inputs: `useEntityTranslations({ tabModel: 'language', styleOrder, initialLocale })`: one tab per
  language, each editing one full key chosen deterministically and named on the tab when not FORMAL; the language's
  other keys stay and go back in the payload (`mergeLanguageTabs`, `translationLanguageOf`, `TranslatableLocale.otherKeys`).
  `maxLength` / `countText` on `TranslatableInput`, `TranslatableMarkdown` and their form-bound variants: a counter in
  code points, the over-limit tab marked, `aria-invalid`, nothing cut; `AdminUiProvider textLimits` sets the defaults by
  kind; `focusFirstOverLimitTranslation(container)` in `./translations`; `countCodePoints`, `overLimitKeys`,
  `TextLimitsContext`, `useTextLimits` in `./logic`. `MarkdownEditorRenderArgs.invalid`.
- `./translations` gains the admin screens on the application's translation controllers (the entities of
  mgamadeus/ddd-common-translations and -political): `createTranslationsApi({ baseApi, apiPrefix, paths? })` (tags
  `AdminUiAppTranslations`, `AdminUiLanguages`, `AdminUiLocales`; a locale write refetches the locales and the
  completeness), `AppTranslationsScreen` (keys with their values per `locale::style`, search and filters, bulk delete,
  "Generate all missing"), `AppTranslationKeyDrawer` (key fields, one row per value, a new value),
  `TranslationCompleteness` (per active locale and writing style, generation per locale and style), `LanguagesScreen`
  (active and writing styles in place), `LocalesScreen` (`isActive` and the default flags in place), `ConfigImportCard`
  / `useConfigImport` (import of the configured languages or locales), `useEntityTranslator` (one
  `translateEntities` request per target locale, for `useTranslationRunner`) and `useContentLocales`.

Logic:

- `./logic`: the navigation model (types `NavigationItem`, `NavigationLeaf`, `NavigationGroup`, `NavigationIcon`,
  `NavigationAccess`, `CrumbRoute`, `CrumbLabel`, `CrumbParams`, `ResolvedCrumb`, `ActiveNavigation`) and its pure
  resolvers: `findActiveNavigation`, `isNavigationLeafActive`, `isNavigationGroupActive`, `filterNavigation` (the rights
  predicate), `resolveCrumbs`, `resolveDocumentTitle`, `documentTitleParts`, `normalisePathname`.
- `./logic`: the api injection of the screen entries (`InjectableBaseApi`, `ApiQueryHook`, `ApiMutationHook`,
  `injectEndpointsOnce`, `toQueryString`, `staticQueryHook`, `staticMutationHook`), `useMemoryUrlState` (search
  parameters in component state for a screen without a router adapter) and `useOptimisticRowPatches` (in-place edits
  of list rows with rollback).

Provider and contract:

- `AdminUiProvider formatLocale` and `textLimits`; `FormatLocaleContext`, `useFormatLocale` in `./i18n`.
- `tokens.json`: the optional `--segmented-control-*` variables above and the `contrast` key.
- `tokens.json`: layer `--layer-chrome` (30), optional properties `--sidebar-w` (16rem), `--sidebar-rail-w` (5rem) and
  the three `--shell-background-*` colours, data attributes `data-shell`, `data-shell-collapsed`,
  `data-shell-content`, `data-shell-sidebar`, `data-shell-topbar`, `data-shell-scrolled`, `data-shell-background`,
  `data-nav-key`. `components.css` sets the defaults and reserves the sidebar width on `[data-shell-content]`.
- README: the layers checklist (dialogs open at `--layer-overlay` 50; a host with a higher overlay scale raises it).

Showcase, import matrix, checks:

- Showcase: sections `./markdown` (through `loadMarkdown`), `./data`, `./workers`, `./shell` (an interactive frame
  with the background, folding breadcrumbs, the menus), the translation admin screens and `MaintenanceActionCard`,
  samples of the new blocks; the sample payloads `showcaseWorkersData`, `showcaseTranslationsData` (with
  `createStaticWorkersApi` / `createStaticTranslationsApi`); `SHOWCASE_COVERAGE` lists every new entry and block.
- Import matrix: `./data` and `./markdown` import logic, i18n and primitives (`./markdown` types only from
  translations); `./workers` logic, i18n, primitives, list and page; `./translations` additionally list and page and,
  from form, `Form`, `FormActions`, `FormDrawer`, `FormField`, `FormSubmitButton`; `./shell` logic, i18n and
  primitives; `./shell-background` no other entry; `./design-studio` primitives, list, page and glass; `./showcase`
  also data, workers, shell and shell-background.
- Checks: `browser-blocks.mjs` in the Next consumer (date presets, bulk menus with a counted confirmation, a
  content-sized pinned actions column, the segmented control's option height, translatable limits, the colour field,
  the route error, the side-by-side drawer, `./markdown` after hydration) and unit tests of the new pure helpers and of
  `check-contrast`.
- Checks: unit tests of both injections (operations, paths, tags, invalidation; the workers one also on the real RTK
  Query store where the install has it), `screens-render.mjs` in `test:render` (both entries on the sample payloads,
  write access disables restart, generation, toggles and imports), and `browser-screens.mjs` in the Next consumer
  (real RTK Query with an in-memory base query: window switch, restart and refetch, chart tooltip, tabs and filters,
  the `isActive` toggle with its refetches, the key drawer, the import, 390 px).
- Checks: resolver unit tests; `shell-render.mjs` (server render: one navigation for sidebar, breadcrumbs and title,
  the rights predicate, no stored state on the server, `./shell` never reaches `./shell-background`); browser checks of
  the shell (active entry, rights predicate, collapse by button and `[`, restored after a reload without a hydration
  warning, rail flyout, mobile menu, folding breadcrumbs, title, RTL).

Fixes:

- A ReactNode description of `PageHeader`, `SectionHeader`, `DetailHeader`, `MediaItemField` and `TranslatableField`
  renders in a `<div>` (a string or number stays in the `<p>`).

## 0.1.0

First stable release: 0.1.0-rc.6 plus the description fix below. Published under the `latest` dist-tag; prereleases
stay on `next`. In short, the release candidates brought (details in the sections below):

- the blocks and their entries `./logic`, `./i18n`, `./primitives`, `./list`, `./page`, `./form`, `./translations`,
  `./media`, `./glass`, `./provider`, `./next`, `./notify-sonner`, the stylesheets `./theme.css` and
  `./components.css`, the manifests `./tokens.json` and `./i18n-keys.json`, the bins and `STANDARDS.md` (rc.2);
- list tables with column tracks, pinned columns, sortable headers, a row index, and status contexts (rc.3);
- `SegmentedControl`, the `./showcase` entry and per-column sort cycles (rc.4);
- Combobox server search, clearing, groups and a create row, selectable rows, `CopyButton`, date input and storage
  helpers, the provider's link component with sticky parameters (rc.5);
- `FormDialog`, the header slot and the document-level save shortcut of `FormActions`, `useConfirm` on the provider
  with `requirePhrase` and a queue, and write access as a presentation aid (rc.6).

Fix:

- A description that is not a string or number (two paragraphs, a list, a `<div>`) renders in a `<div>` instead of the
  `<p>` of `DialogDescription` / `SheetDescription`, with the same classes, `data-slot` and `aria-describedby` wiring:
  no `<p>` nested in a `<p>`, no hydration warning. Covers `useConfirm` / `ConfirmOptions.description`,
  `FormDialog.description`, `FormDrawer.description` and `MediaItemPickerDialog.description`. A string description
  renders the same DOM as in 0.1.0-rc.6. Consumer checks in the browser: a block description in `useConfirm`,
  `FormDialog` and `FormDrawer` (a `<div>` referenced by `aria-describedby`, no `<p>` in a `<p>`, no console error or
  hydration warning), a string description still a `<p>`.

## 0.1.0-rc.6

All additions are optional props or new exports: a caller that uses none of them renders the same DOM as in
0.1.0-rc.5, proven by a server-render snapshot taken from 0.1.0-rc.5 (`form-actions-snapshot.html`: `FormActions`,
`FormSubmitButton`, `AddEntityButton`, `EntityListBulkBar`, `EntityDetailShell`, `FormHeader`, `DetailHeader`), next to
the list snapshot from 0.1.0-rc.2 (`pnpm test:render`; icons are reduced to their own classes, so the snapshot holds
at every lucide-react the peer range admits).

- `FormDialog` in `./form` (type `FormDialogProps`): a form in a dialog with or without a form library. Props `open`,
  `onOpenChange`, `title`, `description`, `children`, `submitLabel`, `pendingLabel`, `cancelLabel`, `isPending`,
  `isDirty` (a close request asks "Discard changes?"), `submitDisabled`, `submitVariant` (`default` / `destructive`),
  `ignoreWriteAccess`, `className`, `onSubmit`, and an optional react-hook-form instance `form` (then `FormField` works
  inside and `onSubmit` gets the parsed values; react-hook-form stays a peer). A real `<form>`: Enter in a text field
  and ⌘S submit it; a dialog opened from it is its own form (its submit never reaches this one). Escape, the backdrop
  and Cancel are ignored while pending or while the promise `onSubmit` returns runs; after a failed submit the dialog
  is usable again. The focus returns to the element that had it when the dialog opened.
- `FormActions`:
  - ⌘S / Ctrl+S listens on `document`. Inside a dialog or drawer (`[role="dialog"]`, `[role="alertdialog"]`) it answers
    anywhere inside the innermost container holding the focus; elsewhere with focus in the form, on the actions (also
    portalled) or nowhere (`body`). In scope it prevents the default, also while the primary is disabled (then nothing
    submits); an event already `defaultPrevented` is left alone, so of two forms only one answers. It submits with
    `form.requestSubmit(submitter)`, the actions' own submit button linked to the form first, else any submit button the
    form owns. (Before: a listener on the form only; focus on `body` or on a portalled footer did nothing.)
  - `placement: 'auto' | 'row' | 'header'` (`header` is new). `auto` moves the pill into the header slot closest above
    the form when one is mounted, else it stays as before; `header` asks for the slot (without one: as `auto`); `row`
    never moves. In a slot the actions are the same pill, floating under the top bar (`--nav-h`) once the header
    scrolls away while the form is in view; the portalled submit button is linked back with the `form` attribute.
  - Inside a dialog that is not a `FormDrawer` the actions render the plain row by themselves (as `sticky={false}`);
    `sticky` without a value is now "pill on a page, row in a dialog", an explicit `sticky` keeps the pill there.
- Header slot in `./primitives`: `FormActionsSlotProvider`, `FormActionsSlot` (types `FormActionsSlotProviderProps`,
  `FormActionsSlotProps`); `EntityDetailShell formActionsSlot` (brings its own provider; a nested shell takes the
  actions of its own forms), `FormHeader formActionsSlot` and `DetailHeader formActionsSlot` (inside a provider around
  header and form). Of several slots in one provider the one closest above the form wins.
- `useConfirm()` in `./logic` (with `ConfirmContext`): `confirm(options): Promise<boolean>` of the nearest
  `AdminUiProvider`, which draws the dialog; nothing to render in the screen. Calls queue; each settles exactly once; an
  unmounted provider settles its pending calls with `false`; Strict Mode safe; the focus returns to the element that
  asked. Without a provider every call answers `false` with one warning outside production. `AdminUiProvider.confirm`
  takes the host's own service (then `useConfirm()` calls it and the package dialog does not render).
  `createConfirmQueue` (types `ConfirmQueue`, `ConfirmQueueEntry`) is the queue behind it. `useConfirmDialog` stays.
- `ConfirmOptions.requirePhrase` and `requirePhraseLabel`: the confirm button stays off until the phrase is typed
  (trimmed, exact), in `useConfirm` and `useConfirmDialog` alike. `useConfirmDialog` now also returns the focus to the
  element that had it when the dialog opened (before: Radix focused no trigger).
- Write access in `./logic`: `WriteAccessProvider value={{ allowed, reason? }}` (nestable, a subtree only narrows; no
  provider = allowed), `useWriteAccess()`, `WriteAccessContext`, `narrowWriteAccess`, `WRITE_ACCESS_ALLOWED`, types
  `WriteAccess`, `WriteAccessProviderProps`. Honoured by `FormSubmitButton`, `FormDialog`'s submit, the actions and
  Delete of `EntityListBulkBar` (not Clear) and `AddEntityButton` as a button (never as a link); the reason is the
  disabled control's title. `ignoreWriteAccess` on `FormSubmitButton`, `FormDialog` and `EntityListBulkAction` for a
  control that only reads. A presentation aid: it replaces no handler guard and no server check.
- Showcase: samples of `FormDialog`, `useConfirm` (with a phrase), the header slot and write access;
  `SHOWCASE_COVERAGE` lists `FormDialog`, `FormActionsSlotProvider`, `FormActionsSlot`.
- Text keys: new `Cancel__form-dialog`, `Type “%phrase%” to confirm`. `Cancel__confirm-dialog` and
  `Confirm__confirm-dialog` are now used by `primitives/confirmDialogView.tsx` (the shared dialog).
- DOM of the new paths only: `data-form-actions-slot` on a slot, `data-form-actions-placement="header"` and
  `data-form-actions-floating` on the pill in a slot, `data-confirm-phrase` around the phrase field.
- Docs: `STANDARDS.md` § 14 (form dialogs and confirmations) and § 15 (write access; the toolbar and bulk sections no
  longer pass the write flag to every control), § 8 header slots; README provider props and confirmations; the skill.
- Consumer checks: the snapshot from 0.1.0-rc.5 and write access (server render); in the browser `FormDialog` (Enter,
  pending, failed submit, a nested dialog, two forms on a page, focus return), the shortcut (focus on `body`, a drawer
  footer button outside the form, focus in another form, a disabled primary, two nested dialogs), header slots (closest
  slot, nested shells, `row`, the `form` attribute, the floating pill) and `useConfirm` (Escape, focus back to the
  trigger, queue, phrase, inside a drawer, two providers, Strict Mode, unmount); unit tests for the confirm queue, the
  missing-provider answer and the write access merge.

## 0.1.0-rc.5

- `EntityListTable` / `EntityListBody`: `rowClassName(item, index)` for extra row classes.
- `useRowSelection`: `isSelectable(item)`. A row it refuses gets a disabled checkbox; "Select all loaded", the header
  state, the count and `selectedKeys` take selectable rows only. `EntityListSelection` gains the optional
  `isItemSelectionDisabled` (a row without a key still gets no checkbox).
- `Combobox`: `clearable` (a clear control; re-picking the picked option clears; without it the value is kept, as
  before), `onSearch` (server search: no client filtering, debounced 300 ms, `''` on close; the list never shows the
  previous term's options) with `isSearching`, option `group` (headings in first-appearance order) and `badge`,
  `onRequestCreate` (a "Create “…”" row while no label equals the trimmed term), `selectedOption` (the label of a picked
  value outside the options), `popoverClassName`; `COMBOBOX_SEARCH_DEBOUNCE_MS`. With `clearable`, `className` sizes a
  wrapper around trigger and clear control.
- `./logic`: `useLatestSearch` (only the answer to the last term counts; aborts the previous request), date input
  values `toDateInputValue`, `fromDateInputValue`, `toDateTimeInputValue`, `fromDateTimeInputValue` with an explicit
  `'local' | 'utc'` zone (`DateInputZone`), `withStickyParams(href, names, currentSearch)`, the guarded storage helpers
  `readStored` / `writeStored` (`StorageArea`, moved from the Next adapters, which use them from here) and
  `buildStorageKey(prefix, area, name)` → `<prefix>.<area>.<name>`.
- `CopyButton` in `./list`: `value`, `label`, `reveal` (`always` / `hover`), `notify` (a toast through `notify`).
- Links: `AdminUiProvider.linkComponent` sets the router link of every block that renders a link (`EntityTabs`,
  `SectionHeader` tabs, `EntityDetailShell` back link, `AddEntityButton`, and `BreadcrumbLink` with an `href`); a
  block's own `linkComponent` still wins. Without the provider prop every link renders as before.
  The link contract (`PageLinkProps`, `PageLinkComponent`, `AnchorLink`) moved to `./primitives` with
  `LinkComponentContext`, `LinkComponentProvider`, `useLinkComponent`; `./page` still exports the old names.
- `EntityListEmpty size="compact"`: one inline line. `DefinitionList layout="rows"`: divided rows, label left, value
  right. `FilterDateRange hideLabel` with `fromLabel` / `toLabel` (and `className`) for an inline range.
- `PageFrame` / `EntityListPage` `asSpecimen`: no `data-page-frame`, no full-height frame (used by the showcase, so a
  host rule keyed to the attribute no longer fires there).
- `SegmentedControl`: a control wider than its container scrolls inside itself, keeping the selected and the focused
  option in view (touch swipes scroll then, the drag preview stays for mouse and pen); options no longer shrink.
  Options take `context` (passed to `t()`) and `translate: false` for already translated text.
- `ConfirmOptions.description`: documented — may be a React node; the package's own confirmations pass plain text.
- Showcase: samples of the new props and blocks; specimen cells shrink (`min-w-0`), so a wide specimen does not widen
  the page at 390 px.
- DOM change: `FormActions` renders `data-form-actions="admin-ui"` (was an empty value), and `components.css` selects
  that value only, so a host's own action bar with a bare `data-form-actions` is no longer restyled.
- Text keys changed (move host translations):
  - `Search for a command to run...` → `Search for a command to run…`
  - the translation progress statuses got the context `translation-status`: `Waiting`, `Translating`, `Done`,
    `Failed`, `Cancelled` → `Waiting__translation-status`, `Translating__translation-status`,
    `Done__translation-status`, `Failed__translation-status`, `Cancelled__translation-status`.
    `Translating…` (the running button label) stays a separate key: a button text, not a status word.
  - new: `Clear`, `Copied`, `Could not copy`, `Create “%term%”`.
- Consumer checks: Combobox in the browser (out-of-order answers, picked label outside the results, reset on close,
  keyboard through groups and the create row, clearing), selectable rows, SegmentedControl in a 358 px container, the
  showcase at 390 px without page scroll and without `data-page-frame`, links through the provider's link component
  keeping sticky parameters; unit tests for the date values (UTC and Europe/Berlin around midnight and both clock
  changes), `withStickyParams` and the storage helpers.

## 0.1.0-rc.4

- `SegmentedControl` in `./primitives`: one value out of a few. Props `value`, `onValueChange`, `options` (`value`,
  `label`, `icon`, `badge`, `description`, `disabled`, `disabledReason`, `className`), `aria-label` (required),
  `height` (32 / 36 / 40 / 48), `iconOnly`, `fullWidth`, `selection` (`surface` / `primary`), `tone`
  (`default` / `onBrand`), `activation` (`automatic` / `manual`), `className`; types `SegmentedControlProps`,
  `SegmentedControlOption`. A radio group (`role="radiogroup"`, `role="radio"` + `aria-checked`, one tab stop): arrows,
  Home and End move and select (manual: move the focus, Space / Enter select), right to left aware, disabled options
  skipped with their reason announced and shown as a tooltip, `description` announced through `aria-describedby`,
  `badge` hidden from assistive technology, `iconOnly` keeps the label as name and tooltip. A sliding indicator,
  measured after layout, without motion under reduced motion; at least a 44 px target on coarse pointers. Pressing and
  dragging across the options previews the choice; the value changes once on release; Escape or a cancelled pointer
  restores it; a touch drag starts only after a sideways movement. New optional properties in `tokens.json`:
  `--segmented-control-radius` (9999px) and `--segmented-control-duration` (200ms), defaults in `components.css`.
- New entry `./showcase`: `Showcase` draws every block of the package in the host's theme, light and dark, one section
  per entry, with the host's sections appended (`sections`, `themes`, `omit`); `SHOWCASE_COVERAGE` lists the drawn
  components per entry. It needs none of the optional peers: `./notify-sonner` loads lazily through `loadNotifySonner`
  and is skipped without it or when the import fails; `./next` is described, never imported. Its texts stay out of
  `i18n-keys.json` (the manifest builder skips the entry). `check-package` allows the entry the block entries only.
- List table sort: `EntityListColumn.sortStart` (`'asc'` / `'desc'`, the first direction when the column becomes
  sorted) and `sortRequired` on `EntityListTable` / `EntityListBody` (never unsorted: the third click returns to the
  first direction). `nextListSort(current, key, { start, required })` takes the same cycle (new type `ListSortCycle`);
  calls without it keep the old cycle. A sortable header with `align: 'end'` puts the arrow before the label.
- Consumer checks: SegmentedControl in the browser (roles, both activation modes, right to left, disabled reason,
  description, icon-only name and tooltip, drag preview with one change on release and none on Escape or cancel); the
  showcase rendered on the server, bundled for the browser without optional peers and hydrated in the Next app; the
  sort cycle with `sortStart` on an end-aligned column. The fixture app sets its UI language in one shared module.

## 0.1.0-rc.3

- List table, all optional (a table without the new props renders the same DOM and classes as 0.1.0-rc.2, proven by
  a server-render snapshot taken from 0.1.0-rc.2, `pnpm test:render`):
  - Column tracks: `EntityListColumn.width` (`'1fr'`, `'2fr'`, `'120px'`), `minWidth` (px, default 120), `align`
    (`start` / `center` / `end`). One column with a width gives every column a track (default `1fr`); share columns
    never go below their minimum, and when the minimums exceed the visible width the table scrolls sideways inside its
    card. A table with tracks is one CSS grid (every row a subgrid, table roles kept); without any width the layout
    stays content-sized.
  - Pinned columns: `pin: 'start' | 'end'`. `end` always holds; `start` only while the table overflows by 120 px or
    more and the pinned columns take less than a third of the visible width. In a table using tracks, pins or the row
    index, the selection column and the row index always pin. A pinned cell paints the card surface and its edge only
    while content scrolls under it.
  - Sortable headers: `sortKey` on the column, `sort` / `onSortChange` on `EntityListTable` and `EntityListBody`;
    not sorted → ascending → descending → not sorted, `aria-sort`, the header content is a button. The table never
    sorts rows itself.
  - Row index: `showRowIndex`, a leading `#` column, 1-based among the loaded rows (new text `Row number`).
  - Sizes are measured after hydration only (server and hydration render use the CSS form of the same tracks).
- `EntityListBody.renderOwnView(mode)`: a view that owns its data and states, drawn in the list card as is, without
  the paged list's skeletons, empty and error states and tail. `renderExtraView` is unchanged.
- `./logic`: `nextListSort`, `parseListSort`, `formatListSort` (`key:asc`), `EntityListSort`, `ListSortDirection`; the
  pure track and pin mechanics `computeListTracks`, `listTrackTemplate`, `minimumListWidth`, `hasListTracks`,
  `resolveListPins`, `shouldHonourStartPins`, `LIST_COLUMN_MIN_WIDTH`, `LIST_PIN_MAX_VISIBLE_SHARE`,
  `LIST_PIN_MIN_OVERFLOW` and their types (`ListColumnWidth`, `ListColumnPin`, `ListColumnAlign`, `ListTrack`,
  `ListTrackLayout`, `ListPinRequest`, `ListPinPlacement`, `ListPinMeasure`, `ListPinLayout`).
- Status contexts: `StatusDefinition.context` and `defineStatusMap(map, { context })` (`StatusMapOptions`; the
  definition's context wins). `StatusBadge` translates label and description with it. `m()` takes an optional
  `{ context }` (`MarkOptions`) that text exports read: `m('Failed', { context: 'import-status' })` → key
  `Failed__import-status`. Existing calls are unchanged.
- `tokens.json`: data attributes `data-list-tracks`, `data-list-pin`, `data-list-pin-edge`, `data-list-overflow-start`,
  `data-list-overflow-end` (read by `components.css`). No new colour role or custom property.
- Removed the optional peer `recharts` (no entry used it).
- Docs: pin the exact version while the package is in 0.x prereleases; neutral examples in `STANDARDS.md`; the list
  section and the skill describe the new table props.
- Consumer checks: the no-prop snapshot and the status context (server render), and a list page with tracks, pins, sort
  and row index in the browser (pin guard at three widths, sideways scroll inside the card at 390 px, sort cycle).

## 0.1.0-rc.2

- The real blocks replace the sample source. Entries: `./logic` (pure helpers, React hooks, browser helpers),
  `./i18n`, `./primitives`, `./list`, `./page`, `./form`, `./translations`, `./media`, `./glass`, `./provider`,
  `./next`, `./notify-sonner`, plus `./theme.css`, `./components.css`, `./tokens.json` (31 colour roles, properties,
  layers, data attributes, utilities per role) and `./i18n-keys.json` (128 texts). `STANDARDS.md` describes how list,
  detail, form and drawer screens are composed.
- Removed: the `./data` entry (no blocks yet).
- `radix-ui` is a peer (`^1.8.1`), no longer a dependency: the host installs one Radix copy.
- Exports use the `default` condition (was `import`).
- New bins: `ddd-admin-ui-check-tokens`, `ddd-admin-ui-check-radix`, `ddd-admin-ui-i18n-manifest` (scripts shipped in
  `dist/scripts`); `scripts/check-tokens.mjs` at the package root is gone. `ddd-admin-ui link-skills` is unchanged.
- `check-package` follows the rules as built: client boundaries without a hook are listed, not failed; runtime and
  type-only edges are checked apart, with file limits for `page → list`, `form → page` and `translations → form`;
  the declarations compile in a strict consumer (bundler and nodenext); the text manifest is compared against the
  built JS; the `utilities` lists of `tokens.json` must equal a fresh extraction.

## 0.1.0-rc.1

- First published version of the scaffold (the content of 0.1.0-rc.0).
- Release step: the version is part of `i18n-keys.json`, so a version bump is followed by `pnpm i18n:manifest`
  before the commit; the release checks refuse a stale manifest.

## 0.1.0-rc.0 (tagged, not published: its manifest named the former version)

- Repository scaffold: unbundled `tsc` build with per-file `'use client'` directives, `check-package` (13 rules, a
  failing fixture per rule), `check-tokens` for hosts, the i18n key manifest, consumer tests (Next 16 build,
  hydration, overlays, CSS, optional peers, strict type checks), CI and the tag release workflow, and the
  `ddd-admin-ui link-skills` command. Sample source only.
