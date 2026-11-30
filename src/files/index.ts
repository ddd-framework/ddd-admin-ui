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
} from './FileManager.tsx';
export type {
  FileActivityCapability,
  FileBulkLinksInput,
  FileDownloadOptions,
  FileFiltersCapability,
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
  FileUploadInput,
  FileVersionsCapability,
  FileWorkingCopyCapability,
  FolderCreateInput,
  FolderDeleteResult,
  FolderPatch,
  LinkTargetsQuery,
} from './fileManagerAdapter.ts';
export { resolveFileManagerFeatures } from './fileManagerFeatures.ts';
export type { FileManagerFeatures } from './fileManagerFeatures.ts';
export { FileBreadcrumbs } from './FileBreadcrumbs.tsx';
export type { FileBreadcrumbsProps } from './FileBreadcrumbs.tsx';
export { FileCard } from './FileCard.tsx';
export type { FileCardProps, FileCardSelection } from './FileCard.tsx';
export { FileDrawer } from './FileDrawer.tsx';
export { FILE_EVENT_LABELS, translateFileAccessAudience, translateFileAccessVariant, translateFileEventType } from './fileEventLabels.ts';
export type { FileDrawerProps } from './FileDrawer.tsx';
export { FileFamilyIcon } from './FileFamilyIcon.tsx';
export type { FileFamilyIconProps } from './FileFamilyIcon.tsx';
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
export { FilePreview } from './FilePreview.tsx';
export type { FilePreviewLoaders, FilePreviewProps } from './FilePreview.tsx';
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
  FILE_CHECK_POLL_INTERVAL_MS,
  FILE_FAMILIES,
  FILE_FAMILY_LABELS,
  FILE_SCAN_STATUSES,
  FILE_VERSION_NOTE_CODES,
  fileFamilyOfContentType,
  fileFamilyOfExtension,
  fileNameStem,
  filePreviewDispositionOf,
  fileSizeLabelOf,
  filePreviewKind,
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
  newestVersionStateOf,
  safeHttpsLinkOf,
  sameFileId,
} from './fileView.ts';
export type {
  AllowedFileTypeView,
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
  FileVersionSystemNote,
  FileVersionView,
  FileView,
  FolderView,
  LinkTargetsView,
  LinkTargetView,
} from './fileView.ts';
export { FolderCard, fileCountLabel, folderContentLabel } from './FolderCard.tsx';
export type { FolderCardProps } from './FolderCard.tsx';
export { FolderNameDialog, MAX_FOLDER_NAME_LENGTH } from './FolderNameDialog.tsx';
export type { FolderNameDialogProps } from './FolderNameDialog.tsx';
export { FileNameDialog, MAX_FILE_NAME_LENGTH } from './FileNameDialog.tsx';
export type { FileNameDialogProps } from './FileNameDialog.tsx';
export { FolderActionsMenu, FolderTree, renderFileAreaIcon } from './FolderTree.tsx';
export type { FileLocation, FolderActionsMenuProps, FolderTreeActions, FolderTreeNavigator, FolderTreeProps } from './FolderTree.tsx';
export { buildFileAreaTree, FILE_AREA_GROUP_COLLAPSE_ABOVE, visibleAreasOfTree } from './fileAreaTree.ts';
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
export { UPLOAD_CONCURRENCY, useFileUploadQueue } from './useFileUploadQueue.ts';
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
export { acceptsImageFiles, isFilePickable } from './filePicking.ts';
export { exportTargetsFor, filesForExportTarget, withFileTransfers } from './fileTransfers.ts';
export type { FileTransfers } from './fileTransfers.ts';
export { FileTransfersProvider, useFileTransfers } from './FileTransfersProvider.tsx';
export type { FileTransfersProviderProps } from './FileTransfersProvider.tsx';
export { FileExportMenu, FileImportActions } from './FileTransferActions.tsx';
export type { FileExportMenuProps, FileImportActionsProps } from './FileTransferActions.tsx';
