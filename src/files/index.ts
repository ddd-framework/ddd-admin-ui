// The files entry: a generic file manager on the host's API (`FileManagerAdapter` with optional capabilities): folder
// tree, grid / table, search and filters, upload tray, drag and drop moves, the details drawer with preview, versions
// and activity, the trash, links and moves into other areas.

export { FileManager } from './FileManager.tsx';
export type {
  FileAreaHeaderSlotProps,
  FileAreaMaintenanceSlotProps,
  FileAreaNavigatorOptions,
  FileAreaPickerSlotProps,
  FileOverviewSlotProps,
  FileAreaSettingsSlotProps,
  FileManagerContext,
  FileManagerProps,
  FileManagerUrlKey,
  FileManagerView,
} from './FileManager.tsx';
export type {
  FileActivityCapability,
  FileBulkLinksInput,
  FileDownloadOptions,
  FileDownloadWaitingNotice,
  FileArchiveView,
  FileEntriesInput,
  FileEntriesResult,
  FileTrashOverviewQuery,
  FileEntriesCopyInput,
  FileEntriesMoveInput,
  FileListFailure,
  FileSkippedEntry,
  FileFiltersCapability,
  FileUploaderView,
  FileUploadersQuery,
  FileUploadersView,
  FileTypeCountsView,
  FileLinkKind,
  FileLinkSet,
  FileLinksCapability,
  FileListOrder,
  FileListQuery,
  FileListState,
  FileLocationCapability,
  FileLocationMiss,
  FileLocationResolution,
  FileManagerActions,
  FileManagerAdapter,
  FileManagerCapabilities,
  FileImportsCapability,
  FileImportSource,
  FileImportDialogProps,
  FileExportsCapability,
  FileExportTarget,
  FileExportDialogProps,
  FileMoveAcrossAreasCapability,
  FileCopyAcrossAreasCapability,
  FileMoveInput,
  FileMoveResult,
  FilePatch,
  FileQueryOptions,
  FileQueryState,
  FileTextCopyInput,
  FileTextSaveInput,
  FileTextSaveResult,
  FileTrashCapability,
  FileTrashQuery,
  FileUploadConflictChoice,
  FileUploadInput,
  FileUploadNameCheck,
  FileUploadNamesInput,
  FileUploadResolution,
  FileVersionsCapability,
  FileWorkingCopyCapability,
  FolderContentCount,
  FolderCreateInput,
  FolderDeleteResult,
  FolderPatch,
  LinkTargetsQuery,
} from './fileManagerAdapter.ts';
export { resolveFileManagerFeatures } from './fileManagerFeatures.ts';
export type { FileManagerFeatures } from './fileManagerFeatures.ts';
export { isFileEntriesResult } from './fileEntriesResult.ts';
export { FileBreadcrumbs } from './FileBreadcrumbs.tsx';
export type { FileBreadcrumbsProps } from './FileBreadcrumbs.tsx';
export { FileAreaHeader } from './FileAreaHeader.tsx';
export type { FileAreaHeaderProps } from './FileAreaHeader.tsx';
export { FileAreaTile } from './FileAreaTile.tsx';
export type { FileAreaTileProps } from './FileAreaTile.tsx';
export {
  clearedFileFilterValuesOf,
  defaultFileAreaTileToneOf,
  FILE_TYPE_FILTER_LABELS,
  fileAreaUsageMeterOf,
  fileFilterChipsOf,
  fileListStateOf,
} from './fileAreaHead.ts';
export type {
  FileAreaHeadView,
  FileAreaTileKind,
  FileAreaTileTone,
  FileAreaTileView,
  FileFilterChip,
  FileFilterUrlKey,
  FileListStateKind,
} from './fileAreaHead.ts';
export { FileFilterChips, FileListToolbar } from './FileListToolbar.tsx';
export type {
  FileFilterChipsProps,
  FileFilterChipView,
  FileListToolbarProps,
  FileListToolbarSearch,
  FileListToolbarView,
  FileSearchScope,
} from './FileListToolbar.tsx';
export { FileListLoading, FileStateNotice } from './FileStateNotice.tsx';
export type { FileListLoadingProps, FileStateNoticeProps, FileStateNoticeTone } from './FileStateNotice.tsx';
export { FileAreaSettingsDialog, MAX_FILE_AREA_TITLE_LENGTH } from './FileAreaSettingsDialog.tsx';
export type { FileAreaSettingsDialogProps, FileAreaSettingsFact } from './FileAreaSettingsDialog.tsx';
export { FileCard } from './FileCard.tsx';
export type { FileCardProps, FileCardSelection } from './FileCard.tsx';
export { FileDrawer } from './FileDrawer.tsx';
export { FILE_EVENT_LABELS, translateFileAccessAudience, translateFileAccessVariant, translateFileEventType } from './fileEventLabels.ts';
export type { FileDrawerProps } from './FileDrawer.tsx';
export { FileFamilyIcon, FileTypeIcon } from './FileFamilyIcon.tsx';
export type { FileFamilyIconProps, FileTypeIconProps } from './FileFamilyIcon.tsx';
export { fileKindLabelOf, fileKindOf } from './fileKinds.ts';
export type { FileKind, FileKindGlyph, FileKindSource, FileKindTone, FileKindTranslate } from './fileKinds.ts';
export { FileOriginMark } from './FileOriginMark.tsx';
export { FileCompactList, compactFileKey, compactFolderKey } from './FileCompactList.tsx';
export type { FileCompactEntry, FileCompactListProps, FileCompactSelectionChange } from './FileCompactList.tsx';
export {
  AreaMenuItems,
  BackgroundMenuItems,
  contextMenuHandlersOf,
  EntriesMenuItems,
  FILE_MENU_CONTENT_CLASS,
  FileMenuAtPoint,
  FileMenuHead,
  FileMenuItems,
  fileMenuShortcutText,
  fileSelectionSummaryOf,
  FolderMenuItems,
  isApplePlatform,
  isContextMenuKey,
  isFileShortcut,
  keyboardMenuAnchorOf,
} from './FileContextMenu.tsx';
export type {
  AreaMenuItemsProps,
  BackgroundMenuItemsProps,
  FileAreaMenuAction,
  FileMenuActions,
  FileMenuAnchor,
  FileMenuAtPointProps,
  FileMenuItemsProps,
  FileMenuShortcut,
  FileMenuTarget,
  EntriesMenuItemsProps,
  FolderMenuItemsProps,
} from './FileContextMenu.tsx';
export { FileCopyMenu, FileItemActions } from './FileItemActions.tsx';
export { FilePathBar } from './FilePathBar.tsx';
export type { FilePathBarProps } from './FilePathBar.tsx';
export {
  filePathText,
  findFolderByPath,
  folderIdOfParam,
  folderParamOf,
  folderPathSuggestions,
  folderPathText,
  parseLocationInput,
  PATH_SEPARATOR,
  pathSegments,
  siblingFolders,
} from './filePaths.ts';
export type { FileLocationInput, FolderPathMatch, FolderPathSuggestion } from './filePaths.ts';
export type { FileItemActionsProps, FileItemHandlers } from './FileItemActions.tsx';
export { FileLinkChips } from './FileLinkChips.tsx';
export type { FileLinkChipsProps } from './FileLinkChips.tsx';
export { FilePreview, FilePreviewWaiting } from './FilePreview.tsx';
export type { FilePreviewLoaders, FilePreviewProps, FilePreviewWaitingProps } from './FilePreview.tsx';
export {
  initiallyShownPdfPages,
  pdfPageOfLocation,
  scrollPreviewToElement,
  scrollPreviewToLine,
  textLineOfLocation,
  textOffsetOfLine,
} from './filePreviewLocation.ts';
export type { FilePreviewLocation } from './filePreviewLocation.ts';
export { FileViewer, FileViewerHeadIconButton, viewableFileVersions } from './FileViewer.tsx';
export { type FileViewerHeaderVariant, type FileViewerHeadLayout, fileViewerHeadLayoutOf } from './fileViewerHead.ts';
export type { FileViewerProps } from './FileViewer.tsx';
export { FileTextEditor } from './FileTextEditor.tsx';
export type { FileTextEditorProps } from './FileTextEditor.tsx';
export { copyFileNameOf, FILE_TEXT_EDIT_MAX_BYTES, fileTextDraftSourceOf, fileTextEditRefusalOf, fileTextForSaving } from './fileTextEditing.ts';
export type { FileTextDraftSource, FileTextEditRefusal } from './fileTextEditing.ts';
export { startFileDownload } from './fileDownload.ts';
export { PDF_PREVIEW_CANVAS_MAX_WIDTH, PdfPreview } from './PdfPreview.tsx';
export type { PdfDocumentLike, PdfJsLike, PdfJsLoader, PdfPageLike, PdfPreviewProps } from './PdfPreview.tsx';
export { TextPreview, TEXT_PREVIEW_BYTES } from './TextPreview.tsx';
export type { TextPreviewProps } from './TextPreview.tsx';
export { readTextHead, TEXT_VIEWER_BYTES, useTextHead } from './useTextHead.ts';
export type { TextHead, TextHeadState } from './useTextHead.ts';
export { CodePreview, CodeText } from './CodePreview.tsx';
export type { CodePreviewProps, CodeTextProps } from './CodePreview.tsx';
export { CODE_HIGHLIGHT_MAX_CHARACTERS, codeHighlighterFromHighlightJs, codeTokensFromHighlightJsHtml } from './codeHighlighting.ts';
export type { CodeHighlighterLike, CodeHighlighterLoader, CodeToken, HighlightJsLike } from './codeHighlighting.ts';
export { MarkdownFilePreview } from './MarkdownFilePreview.tsx';
export type { MarkdownFilePreviewProps, MarkdownFileRenderer, MarkdownFileView } from './MarkdownFilePreview.tsx';
export { fittedImageScaleOf, IMAGE_ZOOM_STEPS, imageBaseSizeOf, ImagePreview, imageZoomBaseOf, nextImageZoom, VECTOR_IMAGE_CLICK_ZOOM } from './ImagePreview.tsx';
export type { ImagePreviewProps } from './ImagePreview.tsx';
export { MediaPreview } from './MediaPreview.tsx';
export type { MediaPreviewProps } from './MediaPreview.tsx';
export { detectCsvDelimiter, parseCsv } from './csvPreview.ts';
export { FILE_NEWEST_VERSION_STATE, FILE_SCAN_STATUS, SCAN_STATUS_EXPLANATION } from './fileStatus.ts';
export {
  codeLanguageOfExtension,
  extensionOf,
  fileAreaGroupLabelBesideNameOf,
  FILE_CHECK_POLL_INTERVAL_MS,
  FILE_FAMILIES,
  FILE_FAMILY_LABELS,
  FILE_SCAN_STATUSES,
  FILE_VERSION_NOTE_CODES,
  fileFamilyOfContentType,
  fileFamilyOfExtension,
  fileAiDescriptionOf,
  fileNameStem,
  filePreviewDispositionOf,
  fileSizeLabelOf,
  filePreviewDirectUrlOf,
  filePreviewKind,
  fileThumbnailUrlOf,
  fileTileUrlOf,
  fileTileExcerptOf,
  FILE_TILE_EXCERPT_MAX_LINES,
  FILE_TILE_EXCERPT_MAX_CHARACTERS,
  fileTileSrcSetOf,
  fileTileSizesOf,
  DEFAULT_FILE_TILE_IMAGE_FIT,
  FILE_TILE_GRID_CLASS,
  FILE_TILE_MEDIA_ASPECT_CLASS,
  FILE_TILE_MIN_WIDTH_PX,
  FILE_TILE_MIN_WIDTH_VARIABLE,
  fileTileImageClassOf,
  filePreviewVariantOf,
  folderDepth,
  folderPath,
  folderSubtreeHeight,
  folderSubtreeIds,
  formatBytes,
  isFileBeingChecked,
  isFileReleased,
  isPageThumbnail,
  isTextPreviewKind,
  MAX_FOLDER_DEPTH,
  newestVersionDetailPartsOf,
  newestVersionStateOf,
  FILE_SCAN_LIMIT_REASON_CODE,
  safeHttpsLinkOf,
  sameFileId,
} from './fileView.ts';
export type {
  FileTileImageFit,
  AllowedFileTypeView,
  FileAiDescriptionView,
  FileAreaGroupView,
  FileAreaIconKind,
  FileAreaKey,
  FileAreaRefView,
  FileAreaSectionView,
  FileAreaStatus,
  FileOriginFact,
  FileOriginLink,
  FileOriginView,
  FileAreaUsagePart,
  FileAreaView,
  FileDetailView,
  FileDownloadView,
  FileEventView,
  FileFamily,
  FileItemId,
  FileLinkRef,
  FileLinkView,
  FileMovePreviewView,
  FileMoveUnlinkView,
  FileNewestVersionState,
  FilePreviewKind,
  FileScanStatus,
  FileTileSource,
  FileVersionSystemNote,
  FileVersionView,
  FileVersionTrashRefusal,
  FileView,
  FolderView,
  LinkTargetsView,
  LinkTargetView,
} from './fileView.ts';
export { FILE_TILE_SELECTED_CLASS, FolderCard, fileCountLabel, folderContentLabel, folderSizeLabel } from './FolderCard.tsx';
export type { FolderCardProps } from './FolderCard.tsx';
export { FolderNameDialog, MAX_FOLDER_NAME_LENGTH } from './FolderNameDialog.tsx';
export type { FolderNameDialogProps } from './FolderNameDialog.tsx';
export { FileNameDialog, MAX_FILE_NAME_LENGTH } from './FileNameDialog.tsx';
export type { FileNameDialogProps } from './FileNameDialog.tsx';
export { FILE_NAVIGATOR_ICON_CLASS, FILE_NAVIGATOR_ROW_CLASS, FolderActionsMenu, FolderTree, renderFileAreaIcon } from './FolderTree.tsx';
export type { FileLocation, FolderActionsMenuProps, FolderTreeActions, FolderTreeNavigator, FolderTreeProps } from './FolderTree.tsx';
export { buildFileAreaTree, FILE_AREA_GROUP_COLLAPSE_ABOVE, fileAreaMarkOf, shownEntriesOfSection, visibleAreasOfTree } from './fileAreaTree.ts';
export type { FileAreaTreeEntry, FileAreaTreeInput, FileAreaTreeSection } from './fileAreaTree.ts';
export {
  FILE_AREA_SEARCH_SIZES,
  isFileAreaSearchRequestActive,
  reduceFileAreaSearch,
  summarizeFileAreaSearch,
} from './fileAreaSearch.ts';
export type {
  FileAreaSearchEvent,
  FileAreaSearchProgress,
  FileAreaSearchProgressMap,
  FileAreaSearchRequest,
  FileAreaSearchSize,
  FileAreaSearchStatus,
  FileAreaSearchSummary,
} from './fileAreaSearch.ts';
export { FileAreaSearchResults, fileAreaSearchRequestOf } from './FileAreaSearchResults.tsx';
export type {
  FileAreaSearchGroupView,
  FileAreaSearchHitView,
  FileAreaSearchOptions,
  FileAreaSearchResultsProps,
  FileAreaSearchState,
  FileAreaSearchValues,
} from './FileAreaSearchResults.tsx';
// the file search (`FileManagerProps.search`): one field over names, content and meaning, the place as tabs
export { FileSearch } from './FileSearch.tsx';
export type {
  FileSearchFilterOptions,
  FileSearchOptions,
  FileSearchPlaceView,
  FileSearchProps,
  FileSearchSourcesView,
  FileSearchSourceView,
  FileSearchUploadersQuery,
} from './FileSearch.tsx';
export {
  addFileSearchOpened,
  addFileSearchRecent,
  CLEARED_FILE_SEARCH_FILTERS,
  EMPTY_FILE_SEARCH_VALUES,
  FILE_SEARCH_FILTER_GROUPS,
  FILE_SEARCH_ORIGINS,
  FILE_SEARCH_OWN_SOURCE,
  FILE_SEARCH_GRID_MIN_HITS,
  FILE_SEARCH_OPENED_MAX,
  FILE_SEARCH_PERIODS,
  FILE_SEARCH_PLACE_SCOPE_KINDS,
  FILE_SEARCH_PLACES,
  FILE_SEARCH_RANK_CLASSES,
  FILE_SEARCH_RECENT_MAX,
  FILE_SEARCH_SORTS,
  fileSearchActiveSetKeyOf,
  fileSearchFamiliesOf,
  fileSearchFilterParametersOf,
  fileSearchHitDataOf,
  fileSearchHitKeyOf,
  fileSearchKeyActionOf,
  fileSearchLocationOf,
  fileSearchOriginsOf,
  fileSearchPassagesOf,
  FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS,
  isFileSearchDescriptionFoldable,
  isFileSearchDescriptionMatch,
  fileSearchPeriodRangeOf,
  fileSearchPlaceOfScopeKind,
  fileSearchPlacesOf,
  fileSearchMiddleTruncatedSegmentsOf,
  fileSearchReasonOf,
  fileSearchRequestOf,
  fileSearchRecognizedFilterPatchOf,
  fileSearchRecognizedFilterUndoOf,
  fileSearchResultOfSet,
  fileSearchSetsOf,
  fileSearchSourcePlanOf,
  fileSearchSourceSelectionOf,
  fileSearchSourcesPatchOf,
  fileSearchUnappliedFilterGroupsOf,
  fileSearchValuesPatchOf,
  fileSearchWordsWithout,
  fileSearchTextSegmentsOf,
  hasFileSearchFilters,
  isFileSearchGridPreferred,
  isFileSearchOpenKey,
  isFileSearchPicture,
  isFileSearchQuestion,
  moveFileSearchActive,
  readFileSearchOpened,
  readFileSearchRecents,
  stableFileSearchOrderOf,
  widenFileSearchPlace,
  writeFileSearchList,
} from './fileSearchModel.ts';
export type {
  FileSearchConnectedDriveCall,
  FileSearchConnectedDriveInput,
  FileSearchFilterGroup,
  FileSearchFilterName,
  FileSearchFilterParameters,
  FileSearchHitTextFields,
  FileSearchHitView,
  FileSearchKeyAction,
  FileSearchKeyEvent,
  FileSearchLocation,
  FileSearchLocationKind,
  FileSearchOpenedEntry,
  FileSearchOrigin,
  FileSearchOwnSpacesCall,
  FileSearchPassageView,
  FileSearchPeriod,
  FileSearchPlace,
  FileSearchPlaceResult,
  FileSearchPlacesInput,
  FileSearchPlaceStatus,
  FileSearchRankClass,
  FileSearchReason,
  FileSearchReasonKind,
  FileSearchRecentEntry,
  FileSearchRecognizedFilterView,
  FileSearchRequest,
  FileSearchRequestContext,
  FileSearchResultSetView,
  FileSearchSort,
  FileSearchSourcePlan,
  FileSearchSourceSelection,
  FileSearchSourcesInput,
  FileSearchState,
  FileSearchStorage,
  FileSearchTextRange,
  FileSearchTextSegment,
  FileSearchUnappliedFiltersView,
  FileSearchUnreadableView,
  FileSearchValues,
} from './fileSearchModel.ts';
export { LinkTargetsDialog } from './LinkTargetsDialog.tsx';
export type { LinkTargetsDialogProps } from './LinkTargetsDialog.tsx';
export { bulkLinkChanges, initialLinkStates, linkKeyOf, linkReferencesOf, linkSetOf } from './linkSelection.ts';
export type { LinkState } from './linkSelection.ts';
export { MoveDialog } from './MoveDialog.tsx';
export type { MoveDialogAreaPicker, MoveDialogProps } from './MoveDialog.tsx';
export { MoveAcrossAreasDialog } from './MoveAcrossAreasDialog.tsx';
export type { MoveAcrossAreasDialogProps, MoveAcrossAreasRequest } from './MoveAcrossAreasDialog.tsx';
export { DROP_ACTIVE_CLASS, DROP_CANDIDATE_CLASS, FILE_MANAGER_DRAG_TYPE, FileDndProvider, useFileDraggable, useFileDropTarget } from './fileDragAndDrop.tsx';
export type { FileDndProviderProps, FileDragItem, FileDropTarget } from './fileDragAndDrop.tsx';
export { QuotaPill } from './QuotaPill.tsx';
export type { QuotaPillProps } from './QuotaPill.tsx';
export { UploadTray } from './UploadTray.tsx';
export type { UploadTrayProps } from './UploadTray.tsx';
export { precheckUpload, uploadFamilyOf } from './uploadPrecheck.ts';
export { FileTrashOverview } from './FileTrashOverview.tsx';
export type { FileTrashOverviewProps } from './FileTrashOverview.tsx';
export {
  initialTrashAreaFilterOf,
  isTrashOriginOpenable,
  trashAreasToEmptyOf,
  trashEntriesByArea,
  trashEntriesOfFilter,
  trashOriginPathOf,
  trashOriginTargetOf,
  trashRestoreGoesToRoot,
} from './fileTrash.ts';
export type { FileTrashAreaFilter, FileTrashAreaView, FileTrashEntryView, FileTrashOverviewState } from './fileTrash.ts';
export { UploadConflictDialog } from './UploadConflictDialog.tsx';
export type { UploadConflictDialogProps } from './UploadConflictDialog.tsx';
export {
  answerUploadConflict,
  currentUploadConflictOf,
  isUploadConflictChoiceOffered,
  remainingUploadConflictsFor,
  skipUnansweredUploadConflicts,
  UPLOAD_NAME_CHECK_LIMIT,
  uploadConflictChoicesOf,
  uploadNameChunksOf,
  uploadResolutionOf,
} from './uploadConflicts.ts';
export type { UploadConflict, UploadConflictDecisions } from './uploadConflicts.ts';
export { UPLOAD_CONCURRENCY, useFileUploadQueue } from './useFileUploadQueue.ts';
export { mergeUploadedFileViews, NO_UPLOADED_FILE_VIEWS, uploadedFileScanStateOf } from './uploadedFileStates.ts';
export type { UploadedFileScanState, UploadedFileViews } from './uploadedFileStates.ts';
export { useUploadedFileViews } from './useUploadedFileViews.ts';
export type { FileUploadQueue, UploadItem, UploadItemStatus, UploadTarget, UseFileUploadQueueOptions } from './useFileUploadQueue.ts';
export { isUploadAborted, UploadError, uploadErrorMessage, uploadWithProgress } from './uploadWithProgress.ts';
export type { UploadFailure, UploadProgressCallbacks, UploadRequest, UploadTransport } from './uploadWithProgress.ts';
export { createStaticFileManagerAdapter } from './staticFileManagerAdapter.ts';
export type { StaticFileManagerData } from './staticFileManagerAdapter.ts';
// Copies between the file manager and other stores (0.10.0): picker, imports, exports.
export { FilePicker } from './FilePicker.tsx';
export type { FilePickerProps } from './FilePicker.tsx';
export { FilePickerDialog } from './FilePickerDialog.tsx';
export type { FilePickerDialogProps } from './FilePickerDialog.tsx';
export { acceptsFilesOfPolicy, acceptsImageFiles, isFilePickable } from './filePicking.ts';
export type { FileTypePolicy } from './filePicking.ts';
export { exportTargetsFor, filesForExportTarget, withFileTransfers } from './fileTransfers.ts';
export type { FileTransfers } from './fileTransfers.ts';
export { FileTransfersProvider, useFileTransfers } from './FileTransfersProvider.tsx';
export type { FileTransfersProviderProps } from './FileTransfersProvider.tsx';
export { FileExportMenu, FileImportActions } from './FileTransferActions.tsx';
export type { FileExportMenuProps, FileImportActionsProps } from './FileTransferActions.tsx';
// Sort, type filter, columns and remembered choices of the lists (state; the headers and the column chooser use them).
export {
  COMPACT_FILE_LIST_COLUMN_ORDER,
  compareFileNames,
  DEFAULT_FILE_LIST_COLUMNS,
  defaultFileSortDirectionOf,
  EMPTY_FILE_LIST_PREFERENCES,
  FILE_LIST_COLUMN_LABELS,
  FILE_LIST_COLUMNS,
  FILE_LIST_ORDERS,
  FILE_TYPE_FILTERS,
  familiesOfTypeFilter,
  fileTypeCountsOf,
  fileListColumnOrderOf,
  fileListOrderOfColumn,
  fileTypeFilterRequestOf,
  formatFileListPreferences,
  formatFileListSort,
  formatFileTypeFilters,
  isFileListOrder,
  nextFileListSort,
  parseFileListPreferences,
  parseFileListSort,
  parseFileTypeFilters,
  sortFoldersForList,
  visibleFileListColumnsOf,
} from './fileListPreferences.ts';
export type {
  FileListColumn,
  FileListOrderKey,
  FileListPreferences,
  FileListSort,
  FileListView,
  FileListViewPreferences,
  FileSortDirection,
  FileTypeFilter,
} from './fileListPreferences.ts';
export { DEFAULT_FILE_LIST_PREFERENCES_KEY, useFileListPreferences } from './useFileListPreferences.ts';
export { DEFAULT_IMAGE_LOAD_CONCURRENCY, IMAGE_LOAD_RETRY_DELAYS_MS } from './imageLoading.ts';
export { FileColumnMenuAtPoint, FileColumnMenuItems, FileColumnsButton } from './FileColumnMenu.tsx';
export type { FileColumnMenuAtPointProps, FileColumnMenuProps } from './FileColumnMenu.tsx';
export { FileNameText } from './FileNameText.tsx';
export type { FileNameTextProps } from './FileNameText.tsx';
export { fileNamePartsOf, personShortNameOf } from './fileNameParts.ts';
export type { FileNameParts } from './fileNameParts.ts';
export { fileDateLabelOf, fileDateTimeLabelOf } from './fileDates.ts';
export type { FileDateOptions } from './fileDates.ts';
export { FileDateText, FileExtensionText, FilePersonText } from './fileListCells.tsx';
export { fileSelectionRunsOf, nextFileSelection } from './fileSelection.ts';
export type { FileSelectionClick, FileSelectionRunPosition, FileSelectionRuns, FileSelectionState } from './fileSelection.ts';
export { FileSelectionBar } from './FileSelectionBar.tsx';
export type { FileSelectionBarAction, FileSelectionBarProps } from './FileSelectionBar.tsx';
export type { FileListPreferencesState } from './useFileListPreferences.ts';
export {
  FILE_INTAKE_IGNORED_NAMES,
  FILE_INTAKE_MAX_FILES,
  intakeFilesByFolder,
  intakeFolderDepth,
  intakeFolderKey,
  intakeFolderPaths,
  intakeTopFolderNames,
  isPasteOfFiles,
  readPickedFiles,
  readTransferredFiles,
  transferCarriesFiles,
} from './fileIntake.ts';
export type { FileIntake, FileIntakeOptions, FileIntakeTransfer, IntakeFile } from './fileIntake.ts';
export { FILE_SEARCH_PREVIEW_COLUMN_CLASS, FILE_SEARCH_PREVIEW_CSS_VARIABLES, FILE_SEARCH_PREVIEW_LINK_CLASS } from './fileSearchPreviewLayout.ts';
export { FILES_NAVIGATOR_COLUMN_CLASS, FILES_NAVIGATOR_CSS_VARIABLES, FILES_NAVIGATOR_PLACEMENTS, type FilesNavigatorPlacement } from './filesNavigatorLayout.ts';
