import type { ReactNode } from 'react';

import type { FileListOrderKey, FileTypeFilter } from './fileListPreferences.ts';

import type {
  FileAreaKey,
  FileAreaRefView,
  FileAreaView,
  FileDetailView,
  FileDownloadView,
  FileEventView,
  FileFamily,
  FileItemId,
  FileLinkRef,
  FileMovePreviewView,
  FileView,
  FolderView,
  LinkTargetsView,
} from './fileView.ts';
import type { FileTrashEntryView, FileTrashOverviewState } from './fileTrash.ts';
import type { UploadProgressCallbacks } from './uploadWithProgress.ts';

/**
 * The seam between the file manager and one API. The blocks of this entry see only the view models of `fileView.ts`.
 *
 * Reads are React hooks (`use…`): the manager calls each exactly once per render, unconditionally, so **the adapter
 * object — capabilities included — must keep its identity** for the life of the manager (a module constant, or
 * `useMemo` with stable dependencies). Writes come from `useActions()`, a hook, so an adapter can bind RTK Query mutation
 * triggers; each action resolves when the request succeeded and rejects with the request's error (the manager shows
 * `normalizeDddError(error).message`). The adapter owns cache invalidation; the manager never refetches by hand.
 *
 * Everything beyond browsing, uploading, renaming, moving inside the area, folders and the trash move is a capability:
 * a control appears only when its capability (and the actions it needs) is there.
 */
export interface FileManagerAdapter {
  /** The area: switch, quota, usage, per-file limit, allow-list. */
  useArea: (areaKey: FileAreaKey) => FileQueryState<FileAreaView>;
  /** Every folder of the area, flat. */
  useFolders: (areaKey: FileAreaKey) => FileQueryState<readonly FolderView[]>;
  /** The list with the manager's query; `null` = skip (the trash is shown). */
  useFiles: (query: FileListQuery | null) => FileListState;
  /**
   * One file for the drawer (versions, activity, hash); `null` = skip. `options.pollingIntervalMs` > 0: fetch the file
   * and its versions again every n ms (the drawer asks for it while a version is still being checked); 0 / absent: off.
   */
  useFile: (fileId: FileItemId | null, options?: FileQueryOptions) => FileQueryState<FileDetailView>;
  /** Every write of the manager, bound to the API's mutations. */
  useActions: () => FileManagerActions;
  /** The optional features this API offers. */
  capabilities?: FileManagerCapabilities;
  /**
   * The kind of the adapter: adapters of one kind call the same hooks in the same order. The manager keys its body by
   * it, so a host that hands a mounted manager an adapter of another kind (other hooks) gets a fresh body instead of a
   * broken hook order; adapters of the same kind keep the mounted body (selection, upload tray, dialogs). Absent:
   * `'default'` — every adapter without a kind counts as one kind.
   */
  kind?: string;
}

/** The kind the manager keys its body by: the adapter's `kind`, else `'default'`. */
export const fileManagerAdapterKindOf = (adapter: Pick<FileManagerAdapter, 'kind'>): string =>
  adapter.kind !== undefined && adapter.kind !== '' ? adapter.kind : 'default';

/** The optional features of an adapter. Absent = the manager offers no control for it. */
export interface FileManagerCapabilities {
  /** Trashed files: a Trash node, restore (`restoreFiles`), final delete (`purgeFiles`), empty (`emptyTrash`). */
  trash?: FileTrashCapability;
  /**
   * The drawer lists the versions; Replace (`uploadVersion`), Restore (`restoreVersion`), Delete older
   * (`deleteOlderVersions`), editing a text file in place (`saveText` + `saveTextAsCopy`).
   */
  versions?: FileVersionsCapability;
  /** The drawer lists the file's events (`FileDetailView.events`). */
  activity?: FileActivityCapability;
  /** Links of files to targets of the host (chips, link dialog, linked / unlinked filters, link tabs). */
  links?: FileLinksCapability;
  /** Moves into other areas (`moveItems`, `previewMove`): a target-area picker and drops on other areas' roots. */
  moveAcrossAreas?: FileMoveAcrossAreasCapability;
  /** "Copy to …" into other areas (the adapter's `copyEntries` gets `targetAreaKey`). */
  copyAcrossAreas?: FileCopyAcrossAreasCapability;
  /** The list filters and orders the backend supports (absent: name search only, ordered by name). */
  filters?: FileFiltersCapability;
  /** Files with uncommitted changes of a working copy carry a badge (`FileView.hasWorkingCopyChanges`). */
  workingCopy?: FileWorkingCopyCapability;
  /** The malware check: scan states and their badges (absent: the states are shown only when not released). */
  malwareScan?: { enabled: boolean };
  /**
   * Locations the folder tree cannot resolve alone: a pasted `drive/<id>`, a path into another area, a file's path
   * (the path bar and a URL `path` that names a file). Without it the path bar resolves folder paths of the open area.
   */
  location?: FileLocationCapability;
  /**
   * Who reads here: `staff` (default) or `partner`. A partner sees no staff-only control (purge, empty trash, area
   * settings and maintenance, the client address of an access).
   */
  audience?: 'staff' | 'partner';
  /**
   * Files of other stores copied into the open folder ("Insert from the media library"): a page action (a menu for
   * several sources) that opens the host's dialog. Only with write access, never in the trash or a link tab.
   */
  imports?: FileImportsCapability;
  /**
   * Files copied out into other stores ("Copy to the media library"): a file action and a bulk action for released
   * files a target accepts; the host's dialog does the rest (a slot, a refusal per file).
   */
  exports?: FileExportsCapability;
}

/** What the host's import dialog gets: where the copies go and how to report them. */
export interface FileImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  areaKey: FileAreaKey;
  /** The open folder (`null` = the area's root). */
  folderId: FileItemId | null;
  /** The open folder as a path inside its area (`/a/b`; `/` = the root). */
  folderPath: string;
  /** The host copied files: the manager loads the list again (the host's adapter may also invalidate its cache). */
  onImported: () => void;
}

/** One store files can be copied in from. */
export interface FileImportSource {
  key: string;
  /** The action's label (`From the media library`), already translated or a text the host's store translates. */
  label: string;
  /** An icon for the action (default a download-into-folder icon). */
  icon?: ReactNode;
  /** The host's picker; it copies the picked files and calls `onImported`. Rendered only while open. */
  renderDialog: (props: FileImportDialogProps) => ReactNode;
}

export interface FileImportsCapability {
  sources: readonly FileImportSource[];
}

/** What the host's export dialog gets: the files to copy out. */
export interface FileExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  areaKey: FileAreaKey;
  /** Released files the target accepts (at least one). */
  files: readonly FileView[];
  /** The host copied files (the manager clears the selection; the files' history shows the copy). */
  onExported: () => void;
}

/** One store files can be copied out into. */
export interface FileExportTarget {
  key: string;
  /** The action's label (`Copy to the media library`). */
  label: string;
  /** An icon for the action (default an export icon). */
  icon?: ReactNode;
  /** Whether a file can go there (a picture); absent = every file. Files not released are never offered. */
  accepts?: (file: FileView) => boolean;
  /**
   * The label with a count, for a selection the target takes only part of: an ICU plural key with `#`
   * (`{count, plural, one {Copy # picture to the media library} other {Copy # pictures to the media library}}`). Absent =
   * `label` followed by "(3 of 5)". The files it does not take are skipped and named after the copy.
   */
  countLabel?: string;
  /**
   * What the target takes, said in a short line (`JPEG, PNG, WebP, HEIC, HEIF, GIF up to 15 MB`): the menu shows it
   * under the action when it skips files of the selection, or why it is switched off. Absent = no line.
   */
  acceptHint?: string;
  /** The host's dialog; it copies the files and calls `onExported`. Rendered only while open. */
  renderDialog: (props: FileExportDialogProps) => ReactNode;
}

export interface FileExportsCapability {
  targets: readonly FileExportTarget[];
}

/** Where a location leads (`FileLocationCapability.resolveLocation`). */
export interface FileLocationResolution {
  found: true;
  /** The area of the location; another area than the open one switches to it. */
  areaKey: FileAreaKey;
  /** The folder to open (`null` = the area's root): the item itself, or a file's folder. */
  folderId: FileItemId | null;
  /** The file the location names (its details open), else `null`. */
  fileId: FileItemId | null;
  /** The location as a path inside its area (`/a/b/file.pdf`). */
  path: string;
}

/** A location that leads nowhere: what was found on the way, for the error. */
export interface FileLocationMiss {
  found: false;
  /** The deepest folder that exists on the way, as a path (`/a`), when known. */
  deepestFolderPath?: string | null;
  /** The first name that does not exist there. */
  missingSegment?: string | null;
  /** The server's message, when it gave one. */
  message?: string | null;
}

export interface FileLocationCapability {
  /** Resolves a typed or pasted location (`/a/b`, `drive/123`, `/workspace/drive/…`) against `areaKey`. */
  resolveLocation: (areaKey: FileAreaKey, input: string) => Promise<FileLocationResolution | FileLocationMiss>;
}

export interface FileTrashCapability {
  /** The area's trash; `null` = skip (the trash is not shown). */
  useTrash: (query: FileTrashQuery | null) => FileListState;
  /**
   * One trash over every area (with `restoreTrashEntries`): the Trash shows all areas with an area filter instead of
   * the open area's trash; `null` = skip. Absent = the per-area trash of `useTrash`.
   */
  useTrashOverview?: (query: FileTrashOverviewQuery | null) => FileTrashOverviewState;
}

export interface FileVersionsCapability {
  /** Extension a replacement must have: `same` (default) or `any`. */
  replacementExtension?: 'same' | 'any';
}

export interface FileActivityCapability {
  /** How many events the drawer lists (default 20). */
  limit?: number;
  /**
   * The file's accesses (viewed, downloaded) for the drawer's "Accesses" tab; `null` = skip. Without it the drawer
   * shows the changes only.
   */
  useAccessEvents?: (fileId: FileItemId | null) => FileQueryState<readonly FileEventView[]>;
}

/** One kind of link target the host offers (`project`, `customer`, …). */
export interface FileLinkKind {
  kind: string;
  /** Singular, already translated or a text the host's store translates (`Project`). */
  label: string;
  /** Plural for the filters (`Projects`); default the label. */
  pluralLabel?: string;
}

export interface FileLinksCapability {
  /** The target kinds, in the order the filters and the dialog show them. */
  kinds: readonly FileLinkKind[];
  /** The targets the link dialog and the filters offer; `null` = skip. */
  useLinkTargets: (query: LinkTargetsQuery | null) => FileQueryState<LinkTargetsView>;
  /** A sentence under the link dialog's title (what a link does in the host). */
  dialogDescription?: string;
}

export interface FileMoveAcrossAreasCapability {
  /** The areas files and folders may move to; called only while the move dialog is open. */
  useMoveTargetAreas: () => FileQueryState<readonly FileAreaRefView[]>;
}

export interface FileCopyAcrossAreasCapability {
  /**
   * The areas "Copy to …" may copy into (the open one included); called only while the copy dialog is open. Absent =
   * the move targets of `moveAcrossAreas`, else only the open area.
   */
  useCopyTargetAreas: () => FileQueryState<readonly FileAreaRefView[]>;
}

export interface FileFiltersCapability {
  family?: boolean;
  /**
   * Search and filters look into the open folder and its subfolders (board DS-15 / DS-16 "In „<folder>“"): the list
   * query keeps `folderId` and sets `recursive`, the type numbers too. Absent = every folder of the area.
   */
  subtree?: boolean;
  /**
   * The type filter of several choices (`FILE_TYPE_FILTERS`: folders, PDF, Word, …; `FileListQuery.typeFilters` and
   * `families`). Replaces `family` where both are set.
   */
  types?: boolean;
  /** Created from / to. */
  created?: boolean;
  /** Changed from / to (`updatedFrom`, `updatedTo`). */
  updated?: boolean;
  uploadedByMe?: boolean;
  /** Who uploaded (`uploadedBy`, a principal key); the choices come from `useUploaders`. */
  uploadedBy?: boolean;
  /**
   * Orders the list may be sorted by (the first is the default). The backend sorts every page (folders first); a
   * column whose order is not listed here is not sortable.
   */
  orders?: readonly FileListOrder[];
  /** The uploaders of an area or folder, the choices of the "Uploaded by" filter (absent: no such filter). */
  useUploaders?: (query: FileUploadersQuery | null) => FileQueryState<FileUploadersView>;
  /**
   * The type menu's numbers (board DS-16): how many entries each choice would list under the other filters. The
   * manager asks with the list's query without the type fields (`family`, `families`, `typeFilters`, the order) and
   * only while the menu is open; absent: the menu shows no numbers.
   */
  useTypeCounts?: (query: FileListQuery | null) => FileQueryState<FileTypeCountsView>;
}

/** The numbers of the type menu per choice (`fileTypeCountsOf` builds them from a count per family); a choice left out shows none. */
export interface FileTypeCountsView {
  counts: Partial<Record<FileTypeFilter, number>>;
}

export interface FileUploadersQuery {
  areaKey: FileAreaKey;
  folderId?: FileItemId | 'root';
  /** Below the folder too. */
  recursive?: boolean;
}

/** One person who uploaded files here (an option of the "Uploaded by" filter). */
export interface FileUploaderView {
  /** The value of `uploadedBy` (a principal key, `account:7`). */
  key: string;
  name: string;
  fileCount?: number | null;
}

export interface FileUploadersView {
  uploaders: readonly FileUploaderView[];
  /** The backend listed only the first ones. */
  isTruncated?: boolean;
}

export interface FileWorkingCopyCapability {
  /** The badge text (default "Unsaved changes"). */
  label?: string;
  /** Its explanation (tooltip). */
  description?: string;
}

/** A read hook's result (the subset of an RTK Query result the manager needs). */
export interface FileQueryState<TData> {
  data: TData | undefined;
  /** First load, no data yet. */
  isLoading: boolean;
  /** Any request in flight (also a background refetch). */
  isFetching?: boolean;
  isError: boolean;
  /** Fetches the current data again (optional: without it the manager waits for the next poll or write). */
  refetch?: () => void;
}

/** Options of a read hook of the adapter. */
export interface FileQueryOptions {
  /** Fetch again every n ms; 0 / absent: no polling. */
  pollingIntervalMs?: number;
}

/** A growing list window. */
export interface FileListState {
  items: readonly FileView[];
  isLoading: boolean;
  /** A background refetch with rows on screen. */
  isRefetching?: boolean;
  isFetchingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
  isError: boolean;
  /** Why the list failed, when the adapter knows (with `isError`): the list card shows that state instead of the general one. */
  failure?: FileListFailure | null;
  /** Fetches the rows again (optional; the manager calls it when an open file's check has finished). */
  refetch?: () => void;
}

/**
 * Why a list could not be read, when the adapter knows more than "failed" (a connected drive's provider answer; board
 * DS-22). `unavailable`: the source does not answer (Try again); `folderMissing`: the open folder is gone (Check again,
 * back to the area's root); `noAccess`: the source refuses (back to the root). Title and text come translated.
 */
export interface FileListFailure {
  kind: 'unavailable' | 'folderMissing' | 'noAccess';
  title: string;
  description?: string | null;
}

/** What the list is sorted by (`FILE_LIST_ORDERS`). */
export type FileListOrder = FileListOrderKey;

/**
 * The list query of the manager. Folder scope: a folder id, `'root'`, or `undefined` = every folder of the area (search,
 * filters, a link tab). With `recursive` the folder and every folder below it (search and filters of an adapter with
 * `filters.subtree`).
 */
export interface FileListQuery {
  areaKey: FileAreaKey;
  folderId?: FileItemId | 'root';
  /** `folderId` and every folder below it; only sent to an adapter with `filters.subtree`. */
  recursive?: boolean;
  /** Name search; already trimmed. */
  q?: string;
  family?: FileFamily;
  /** Several families at once (the type filter; the backend lists files only then). */
  families?: readonly FileFamily[];
  /** The type filter's choices as picked (`FOLDER` keeps folders; the adapter may need it beside `families`). */
  typeFilters?: readonly FileTypeFilter[];
  /** Changed on or after this day (`YYYY-MM-DD`). */
  updatedFrom?: string;
  /** Changed on or before this day (`YYYY-MM-DD`). */
  updatedTo?: string;
  /** Uploaded by this principal (`FileUploaderView.key`). */
  uploadedBy?: string;
  /** Files linked to this target (capability `links`). */
  linkTarget?: FileLinkRef;
  /** Only files without any link. */
  unlinked?: boolean;
  /** Only files with at least one link. */
  linked?: boolean;
  uploadedByMe?: boolean;
  /** Created on or after this day (`YYYY-MM-DD`, the viewer's calendar day). */
  createdFrom?: string;
  /** Created on or before this day (`YYYY-MM-DD`). */
  createdTo?: string;
  orderBy?: FileListOrder;
  orderDirection?: 'asc' | 'desc';
}

export interface FileTrashQuery {
  areaKey: FileAreaKey;
}

/** The trash over areas: every area the reader can read (`areaKeys` null) or the named ones. */
export interface FileTrashOverviewQuery {
  /** Only this area's entries (the area filter); `null` = every area. The areas and their counts come either way. */
  areaKey: FileAreaKey | null;
}

export interface LinkTargetsQuery {
  areaKey: FileAreaKey;
  q?: string;
}

/** One upload: the target and the file. */
export interface FileUploadInput {
  areaKey: FileAreaKey;
  /** `null` = the area's root. */
  folderId: FileItemId | null;
  file: File;
  description?: string;
  /** Links set on the new file (a link tab's target). */
  links: readonly FileLinkRef[];
  /**
   * The answer to the conflict question when the name was taken in the folder (`checkUploadNames`): the upload
   * becomes the existing file's next version, or goes in under another name. Absent = a plain upload (a taken name
   * is the adapter's refusal).
   */
  resolution?: FileUploadResolution;
}

/** What an upload does with a name that is taken in its folder (the answer of the conflict question). */
export type FileUploadResolution =
  /** The existing file's next version, written on top of `baseVersionId` (null: on top of whatever is newest). */
  | { kind: 'version'; fileId: FileItemId; baseVersionId: FileItemId | null }
  /** A new file beside the existing one, under `name` (`Notes (2).md`). */
  | { kind: 'keepBoth'; name: string };

/** The choices of the conflict question; `skip` sends nothing. */
export type FileUploadConflictChoice = 'version' | 'keepBoth' | 'skip';

/** One name of a batch of uploads, checked in its folder before any byte is sent (`checkUploadNames`). */
export interface FileUploadNameCheck {
  /** The name as asked. */
  name: string;
  /** A file or folder of this name is in the folder. */
  isTaken: boolean;
  /** The name "Keep both" gives the upload (the asked name while it is free). */
  keepBothName: string;
  /** The entry of this name is a folder. */
  isFolder?: boolean;
  /** The existing file, when it is one. */
  existingFileId?: FileItemId | null;
  /** The existing file's newest version: the base of a new version. */
  existingVersionId?: FileItemId | null;
  /** The viewer may write the upload as the existing file's next version (a file it may change). */
  canAddVersion: boolean;
}

/** The names of one batch of uploads into one folder. */
export interface FileUploadNamesInput {
  areaKey: FileAreaKey;
  /** `null` = the area's root. */
  folderId: FileItemId | null;
  names: readonly string[];
}

/** Only the named fields. */
export interface FilePatch {
  name?: string;
  description?: string;
  folderId?: FileItemId | null;
}

/** Several files' links changed at once: only the changes. */
export interface FileBulkLinksInput {
  fileIds: readonly FileItemId[];
  add: readonly FileLinkRef[];
  remove: readonly FileLinkRef[];
}

/** One file's complete link set. */
export interface FileLinkSet {
  links: readonly FileLinkRef[];
}

export interface FolderCreateInput {
  areaKey: FileAreaKey;
  parentFolderId: FileItemId | null;
  name: string;
}

export interface FolderPatch {
  name?: string;
  /** `null` = move to the area's root. */
  parentFolderId?: FileItemId | null;
}

/** Files and folders of one area (a selection of both). */
export interface FileEntriesInput {
  fileIds: readonly FileItemId[];
  folderIds: readonly FileItemId[];
}

export interface FileEntriesMoveInput extends FileEntriesInput {
  /** `null` = the area's root. */
  folderId: FileItemId | null;
}

/** "Copy to …": the entries and the target folder, in this area or (`targetAreaKey`) in another one. */
export interface FileEntriesCopyInput extends FileEntriesMoveInput {
  /** Another area of the manager's areas; absent = the open area. */
  targetAreaKey?: FileAreaKey;
}

/** An entry a bulk action or an archive left out: its id (the manager names it) or its path, and why. */
export interface FileSkippedEntry {
  id?: FileItemId | null;
  /** The name or path, when the adapter knows it (an archive names paths inside the selection). */
  name?: string | null;
  reason: string;
}

/** What a bulk action over entries did; absent (`void`) = all done. The manager names the skipped ones. */
export interface FileEntriesResult {
  doneCount?: number;
  skipped?: readonly FileSkippedEntry[];
  /** One sentence the manager shows after the result (copies that wait for their check in the target); absent = none. */
  notice?: string | null;
}

/** A prepared archive (ZIP) of entries: the manager opens `downloadUrl`, then names what it left out. */
export interface FileArchiveView {
  fileName: string;
  /** Opened without the session; valid for a short time only. */
  downloadUrl: string;
  fileCount: number;
  folderCount: number;
  skipped: readonly FileSkippedEntry[];
}

/** Files and / or folders into a folder of an area (another area for capability `moveAcrossAreas`). */
export interface FileMoveInput {
  fileIds: readonly FileItemId[];
  folderIds: readonly FileItemId[];
  targetAreaKey: FileAreaKey;
  /** `null` = the target area's root. */
  folderId: FileItemId | null;
}

export interface FileMoveResult {
  movedFiles: number;
  movedFolders: number;
  /** Links removed because their target is not part of the target area. */
  removedLinks?: number;
}

/** What a folder holds with everything below it (the answer of `countFolderContents`). */
export interface FolderContentCount {
  /** Files (not trashed) in the folder and in every folder below it. */
  fileCount: number;
  /** Folders below it, the folder itself not counted. */
  folderCount: number;
}

export interface FolderDeleteResult {
  trashedFiles: number;
  deletedFolders: number;
}

export interface FileDownloadOptions {
  /** A specific version; default the current one. */
  versionId?: FileItemId;
  /** `inline` only for JPEG / PNG / GIF / WebP, PDF and the server's sanitised picture (the server refuses it otherwise). */
  disposition: 'inline' | 'attachment';
  /**
   * `PREVIEW` = what the drawer shows (an access the server may record as "viewed"); `THUMBNAIL` = a small picture in
   * a list (never recorded); `PDF_RENDITION` = the PDF the server renders of a document (`FileView.hasPdfRendition`;
   * the answer may be `pending` or `failed`); `SANITIZED_IMAGE` = the picture the server sanitised of a vector file
   * (`FileView.hasSanitizedImage`): the answer's URL must serve that copy as a picture type and never the uploaded
   * bytes — an adapter that cannot say so answers `failed` (the file then has no preview); default `ORIGINAL` = a
   * download (recorded as "downloaded").
   */
  variant?: 'ORIGINAL' | 'PREVIEW' | 'THUMBNAIL' | 'PDF_RENDITION' | 'SANITIZED_IMAGE';
  /**
   * The adapter must wait before the link exists (a connected drive's file whose malware check still runs): it calls
   * this once when the wait starts and the returned function when it ends (or the promise settles; the manager also
   * ends it then). The manager disables the drawer's Download with a spinner meanwhile; for a preview (0.25.1)
   * `FilePreview` shows `FilePreviewWaiting` with the notice's line instead. Absent: nobody listens. The preview box
   * also shows `FilePreviewWaiting` (its own line) for a `pending` answer and once the first `getDownload` has been out
   * for about a second, whether or not the adapter calls this.
   */
  onWaiting?: (notice: FileDownloadWaitingNotice) => (() => void) | void;
}

/** Why a download waits (`FileDownloadOptions.onWaiting`): the line the adapter shows, already translated. */
export interface FileDownloadWaitingNotice {
  /** `Being checked – the download starts by itself`; null: the manager's own line. */
  text?: string | null;
}

/** The text of a file, saved as a new version on top of the version it was read from. */
export interface FileTextSaveInput {
  text: string;
  /** The version the text was read from: the save is refused (`conflict`) when the file has a newer one. `null` = unknown. */
  baseVersionId: FileItemId | null;
}

/**
 * What a text save did: `saved` = a new version exists (`file` shows it, possibly still being checked); `conflict` =
 * the file has a newer version than `baseVersionId`, nothing was written.
 */
export type FileTextSaveResult = { status: 'saved'; file: FileView } | { status: 'conflict'; message?: string | null };

/** A text saved as a new file beside the one it came from (the way out of a conflict). */
export interface FileTextCopyInput {
  text: string;
  /** The copy's name as the manager proposes it (`Notes (copy).md`); the adapter picks a free one when it is taken. */
  name: string;
}

/** The writes of the manager; the optional ones belong to a capability. */
export interface FileManagerActions {
  /** One upload with progress (`uploadWithProgress` or a direct upload to a store). Resolves with the new file. */
  upload: (input: FileUploadInput, callbacks: UploadProgressCallbacks) => Promise<FileView>;
  /**
   * The names of a batch of uploads checked in their folder before any byte is sent (one answer per asked name). A
   * taken name raises the conflict question (new version, keep both, skip; "for all" with several) and the upload
   * goes with its `resolution`. Absent = no question: a taken name is the upload's own refusal.
   */
  checkUploadNames?: (input: FileUploadNamesInput) => Promise<readonly FileUploadNameCheck[]>;
  /** A download / preview link (through the release gate). */
  getDownload: (fileId: FileItemId, options: FileDownloadOptions) => Promise<FileDownloadView>;
  patchFile: (fileId: FileItemId, patch: FilePatch) => Promise<unknown>;
  /** Files into a folder of the open area. May answer a `FileEntriesResult` (the manager names skipped files). */
  moveFiles: (fileIds: readonly FileItemId[], folderId: FileItemId | null) => Promise<unknown>;
  /** Into the trash (with capability `trash`) or deleted (without it). May answer a `FileEntriesResult`. */
  trashFiles: (fileIds: readonly FileItemId[]) => Promise<unknown>;
  /**
   * Moves files and folders of the area at once (a selection of both); absent = files with `moveFiles`, then each
   * folder with `patchFolder`.
   */
  moveEntries?: (input: FileEntriesMoveInput) => Promise<FileEntriesResult | void>;
  /** Moves files and folders (with their contents) to the trash at once; absent = `trashFiles`, then `deleteFolder` per folder. */
  trashEntries?: (input: FileEntriesInput) => Promise<FileEntriesResult | void>;
  /**
   * One archive (ZIP) of files and folders (folders with everything below them): "Download" of a selection with folders
   * or of more than one entry. Absent = a selection downloads its files one by one, folders not at all.
   */
  downloadEntries?: (input: FileEntriesInput) => Promise<FileArchiveView>;
  /**
   * Copies files and folders (folders with everything below them) into a folder of this or another area, a result
   * per entry: "Copy to …" in the menus of files, folders and selections (board DS-18). Absent = no such entry.
   */
  copyEntries?: (input: FileEntriesCopyInput) => Promise<FileEntriesResult | void>;
  createFolder: (input: FolderCreateInput) => Promise<FolderView>;
  patchFolder: (folderId: FileItemId, patch: FolderPatch) => Promise<unknown>;
  deleteFolder: (folderId: FileItemId) => Promise<FolderDeleteResult>;
  /**
   * What a folder holds with everything below it, asked before the delete dialog opens so it names the true numbers.
   * Absent, failed or slower than a few seconds: the dialog counts from the folder tree (`FolderView.fileCount`, else
   * `entryCount`), and where a folder of the subtree has no count it names no number ("the files in this folder").
   */
  countFolderContents?: (folderId: FileItemId) => Promise<FolderContentCount>;
  // trash; each may answer a `FileEntriesResult` (the manager names skipped entries with their reason)
  restoreFiles?: (fileIds: readonly FileItemId[]) => Promise<unknown>;
  purgeFiles?: (fileIds: readonly FileItemId[]) => Promise<unknown>;
  emptyTrash?: (areaKey: FileAreaKey) => Promise<unknown>;
  // versions
  uploadVersion?: (fileId: FileItemId, file: File, callbacks: UploadProgressCallbacks) => Promise<FileView>;
  restoreVersion?: (fileId: FileItemId, versionId: FileItemId) => Promise<unknown>;
  deleteOlderVersions?: (fileId: FileItemId) => Promise<unknown>;
  /** An older version into the trash on its own (offered where the version says `canTrash`). */
  trashVersion?: (fileId: FileItemId, versionId: FileItemId) => Promise<unknown>;
  // the trash over every area (capability `trash.useTrashOverview`)
  /** Restores entries of any areas (files and folders to their folder, versions into their file's history). */
  restoreTrashEntries?: (entries: readonly FileTrashEntryView[]) => Promise<FileEntriesResult | void>;
  /** Deletes entries of any areas for good. */
  purgeTrashEntries?: (entries: readonly FileTrashEntryView[]) => Promise<FileEntriesResult | void>;
  // editing in place (text files): both must be there for "Edit"
  /** A new version with this text on top of `baseVersionId`; never on top of a newer one. */
  saveText?: (fileId: FileItemId, input: FileTextSaveInput) => Promise<FileTextSaveResult>;
  /** The text as a new file in the folder of `fileId`; resolves with it. */
  saveTextAsCopy?: (fileId: FileItemId, input: FileTextCopyInput) => Promise<FileView>;
  // links
  setLinks?: (fileId: FileItemId, links: FileLinkSet) => Promise<unknown>;
  bulkLinks?: (input: FileBulkLinksInput) => Promise<unknown>;
  // moves into other areas and folder moves in one request
  moveItems?: (input: FileMoveInput) => Promise<FileMoveResult>;
  previewMove?: (input: FileMoveInput) => Promise<FileMovePreviewView>;
}
