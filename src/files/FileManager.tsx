'use client';

import { normalizeDddError } from '@mgamadeus/ddd-web/contract';
import {
  ArchiveRestore,
  ArrowLeft,
  CloudOff,
  CloudUpload,
  Eye,
  FileInput,
  FolderOpen,
  Download,
  FileOutput,
  FilePen,
  FolderInput,
  FolderPlus,
  FolderUp,
  FolderTree as FolderTreeIcon,
  Link2,
  ListTree,
  Lock,
  MoreHorizontal,
  RefreshCw,
  Search,
  Settings,
  Settings2,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react';
import { type DragEvent, Fragment, type MouseEvent as ReactMouseEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { m } from '../i18n/store.ts';
import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { DateCell } from '../list/cells.tsx';
import { EmptyValue } from '../list/EmptyValue.tsx';
import { EntityListBody } from '../list/EntityListBody.tsx';
import { EntityListCard } from '../list/EntityListCard.tsx';
import type { EntityListColumn } from '../list/EntityListTable.tsx';
import { EntityListToolbar } from '../list/EntityListToolbar.tsx';
import { EntityListViewToggle } from '../list/EntityListViewToggle.tsx';
import { FilterDateRange, type FilterOption, FilterPanel, FilterSelect } from '../list/filters.tsx';
import { StatusBadge } from '../list/StatusBadge.tsx';
import type { EntityDrawerUrlAdapter } from '../logic/pure/entityDrawer.ts';
import { notify } from '../logic/pure/notify.ts';
import { renameUrlStateKeys, type UrlStateAdapter } from '../logic/pure/urlListState.ts';
import { useConfirm } from '../logic/react/useConfirm.ts';
import { useCopyToClipboard } from '../logic/react/useCopyToClipboard.ts';
import { useEntityDrawer } from '../logic/react/useEntityDrawer.ts';
import { useMemoryUrlState } from '../logic/react/useMemoryUrlState.ts';
import { useRowSelection } from '../logic/react/useRowSelection.ts';
import { useUrlListState } from '../logic/react/useUrlListState.ts';
import { useWriteAccess } from '../logic/react/writeAccess.ts';
import { DEFAULT_DATE_RANGE_PRESETS, dateRangePresetOf } from '../logic/pure/dateRangePresets.ts';
import { formatDate } from '../logic/pure/format.ts';
import { PageFrame } from '../page/PageFrame.tsx';
import { PAGE_INSET_CLASS } from '../page/PageHeader.tsx';
import { Badge } from '../primitives/badge.tsx';
import { Alert, AlertDescription, AlertTitle } from '../primitives/alert.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../primitives/sheet.tsx';
import { compactFolderKey, type FileCompactEntry, FileCompactList, type FileCompactSelectionChange } from './FileCompactList.tsx';
import {
  AreaMenuItems,
  BackgroundMenuItems,
  contextMenuHandlersOf,
  EntriesMenuItems,
  type FileAreaMenuAction,
  type FileMenuActions,
  type FileMenuAnchor,
  FileMenuAtPoint,
  FileMenuItems,
  type FileMenuTarget,
  FolderMenuItems,
  isApplePlatform,
  isFileShortcut,
  keyboardMenuAnchorOf,
} from './FileContextMenu.tsx';
import { fileKindLabelOf } from './fileKinds.ts';
import { folderDeleteContentFromTree, folderDeleteDescription, resolveFolderDeleteContent, runFolderDeleteExclusively } from './folderDelete.ts';
import { FileOriginMark } from './FileOriginMark.tsx';
import { FileBreadcrumbs } from './FileBreadcrumbs.tsx';
import { FileAreaHeader } from './FileAreaHeader.tsx';
import { clearedFileFilterValuesOf, FILE_TYPE_FILTER_LABELS, type FileAreaHeadView, fileFilterChipsOf, fileListStateOf } from './fileAreaHead.ts';
import { FileFilterChips, type FileFilterChipView, FileListToolbar, type FileSearchScope } from './FileListToolbar.tsx';
import { FileListLoading, FileStateNotice } from './FileStateNotice.tsx';
import { FileCard } from './FileCard.tsx';
import {
  DROP_ACTIVE_CLASS,
  DROP_CANDIDATE_CLASS,
  FILE_MANAGER_DRAG_TYPE,
  FileDndProvider,
  type FileDragItem,
  type FileDropTarget,
  useFileDraggable,
  useFileDropTarget,
} from './fileDragAndDrop.tsx';
import { startFileDownload } from './fileDownload.ts';
import { fileDownloadWaitingIdsWith, isFileDownloadWaiting } from './fileDownloadWaiting.ts';
import { FileDrawer } from './FileDrawer.tsx';
import { FileViewer } from './FileViewer.tsx';
import { FileFamilyIcon, FileTypeIcon } from './FileFamilyIcon.tsx';
import { FileItemActions, type FileItemHandlers } from './FileItemActions.tsx';
import { FileImportActions } from './FileTransferActions.tsx';
import { FileNameDialog } from './FileNameDialog.tsx';
import { exportActionLabelOf, exportTargetsFor, filesForExportTarget, withFileTransfers } from './fileTransfers.ts';
import { useFileTransfers } from './FileTransfersProvider.tsx';
import { FilePathBar } from './FilePathBar.tsx';
import { filePathText, findFolderByPath, folderIdOfParam, folderParamOf, folderPathText, parseLocationInput, pathSegments, siblingFolders } from './filePaths.ts';
import { FileLinkChips } from './FileLinkChips.tsx';
import { FILE_MANAGER_OVERLAY_SELECTOR, pasteReachesFileManager } from './fileManagerOverlays.ts';
import { FILES_NAVIGATOR_COLUMN_CLASS, FILES_NAVIGATOR_PLACEMENTS } from './filesNavigatorLayout.ts';
import { type FileUploadAction, fileUploadActionsOf } from './fileUploadActions.ts';
import {
  defaultFileSortDirectionOf,
  type FileListSort,
  fileTypeFilterRequestOf,
  DEFAULT_FILE_LIST_COLUMNS,
  FILE_LIST_COLUMN_LABELS,
  type FileListColumn,
  fileListColumnOrderOf,
  formatFileListSort,
  formatFileTypeFilters,
  isFileListOrder,
  parseFileListSort,
  visibleFileListColumnsOf,
  parseFileTypeFilters,
  sortFoldersForList,
} from './fileListPreferences.ts';
import { DEFAULT_FILE_LIST_PREFERENCES_KEY, useFileListPreferences } from './useFileListPreferences.ts';
import { DEFAULT_IMAGE_LOAD_CONCURRENCY } from './imageLoading.ts';
import { ImageLoadQueueProvider } from './useQueuedImage.tsx';
import { FileSelectionBar, type FileSelectionBarAction } from './FileSelectionBar.tsx';
import { FileColumnMenuAtPoint, FileColumnsButton } from './FileColumnMenu.tsx';
import { FileDateText, FileExtensionText, FilePersonText } from './fileListCells.tsx';
import { FileNameText } from './FileNameText.tsx';
import { fileSelectionRunsOf, nextFileSelection } from './fileSelection.ts';
import { isFileEntriesResult } from './fileEntriesResult.ts';
import { fileManagerAdapterKindOf } from './fileManagerAdapter.ts';
import type {
  FileEntriesResult,
  FileExportTarget,
  FileListOrder,
  FileListQuery,
  FileListState,
  FileManagerAdapter,
  FileQueryState,
  FileSkippedEntry,
  FileTrashQuery,
  FileUploadersQuery,
  FileUploadersView,
  FileTypeCountsView,
  LinkTargetsQuery,
} from './fileManagerAdapter.ts';
import { resolveFileManagerFeatures } from './fileManagerFeatures.ts';
import { FILE_NEWEST_VERSION_STATE, FILE_SCAN_STATUS } from './fileStatus.ts';
import {
  FILE_FAMILIES,
  FILE_FAMILY_LABELS,
  DEFAULT_FILE_TILE_IMAGE_FIT,
  FILE_TILE_GRID_CLASS,
  type FileTileImageFit,
  type FileAreaKey,
  type FileAreaRefView,
  type FileAreaView,
  type FileFamily,
  type FileItemId,
  type FileLinkRef,
  type FileView,
  type FolderView,
  folderDepth,
  folderPath,
  folderSubtreeHeight,
  folderSubtreeIds,
  formatBytes,
  isFileReleased,
  newestVersionStateOf,
  isPageThumbnail,
  type LinkTargetsView,
  type LinkTargetView,
  MAX_FOLDER_DEPTH,
  personWithOnBehalfOf,
  sameFileId,
  fileSizeLabelOf,
} from './fileView.ts';
import { FolderCard, folderSizeLabel } from './FolderCard.tsx';
import { FolderNameDialog } from './FolderNameDialog.tsx';
import { type FileLocation, FolderTree, type FolderTreeActions, type FolderTreeNavigator, renderFileAreaIcon } from './FolderTree.tsx';
import { type FileAreaSearchGroupView, type FileAreaSearchHitView, type FileAreaSearchOptions, FileAreaSearchResults, type FileAreaSearchValues, fileAreaSearchRequestOf } from './FileAreaSearchResults.tsx';
import { FileSearch, type FileSearchOptions, type FileSearchPlaceView, type FileSearchSourcesView } from './FileSearch.tsx';
import {
  type FileSearchHitView,
  type FileSearchOpenedEntry,
  type FileSearchRecognizedFilterView,
  type FileSearchState,
  type FileSearchValues,
  fileSearchPlacesOf,
  fileSearchRequestOf,
  fileSearchSourceSelectionOf,
  fileSearchRecognizedFilterPatchOf,
  fileSearchRecognizedFilterUndoOf,
  fileSearchValuesPatchOf,
  isFileSearchOpenKey,
} from './fileSearchModel.ts';
import { LinkTargetsDialog } from './LinkTargetsDialog.tsx';
import { type MoveAcrossAreasRequest, MoveAcrossAreasDialog } from './MoveAcrossAreasDialog.tsx';
import { type MoveDialogAreaPicker, MoveDialog } from './MoveDialog.tsx';
import type { MarkdownFileRenderer } from './MarkdownFilePreview.tsx';
import type { PdfJsLoader } from './PdfPreview.tsx';
import type { CodeHighlighterLoader } from './codeHighlighting.ts';
import { QuotaPill } from './QuotaPill.tsx';
import { UploadConflictDialog } from './UploadConflictDialog.tsx';
import type { UploadConflict, UploadConflictDecisions } from './uploadConflicts.ts';
import { UploadTray } from './UploadTray.tsx';
import { FileTrashOverview } from './FileTrashOverview.tsx';
import { type FileTrashAreaFilter, type FileTrashOverviewState, initialTrashAreaFilterOf } from './fileTrash.ts';
import { useFileUploadQueue } from './useFileUploadQueue.ts';
import { useUploadedFileViews } from './useUploadedFileViews.ts';
import {
  type FileIntake,
  intakeFilesByFolder,
  intakeFolderDepth,
  intakeFolderKey,
  intakeFolderPaths,
  intakeTopFolderNames,
  isPasteOfFiles,
  readPickedFiles,
  readTransferredFiles,
} from './fileIntake.ts';

/** The URL keys of the manager: where it stands, the view and the filters. */
const LIST_KEYS = [
  'area',
  'folder',
  'tab',
  'view',
  'q',
  'family',
  // the type filter of several choices (`PDF,IMAGE`), who uploaded (a principal key), the changed range
  'types',
  'link',
  'target',
  'mine',
  'by',
  'from',
  'to',
  'ufrom',
  'uto',
  // `name:asc` (a bare `created` still reads, with its default direction)
  'order',
  // the search over every area (`areaSearch`): words, scope, type, changed range, size, content switch
  'sq',
  'sscope',
  'sfamily',
  'sfrom',
  'sto',
  'ssize',
  'scontent',
  // the file search (`search`): its period, order and the weaker hits (with `sq`, `sscope`, `sfamily`, `sfrom`, `sto`)
  'speriod',
  'ssort',
  'sweaker',
  // the file search's further filters (`search.filters`): source, space, uploaded by, by me, created, origin
  'ssource',
  'sspace',
  'sby',
  'smine',
  'screated',
  'scfrom',
  'scto',
  'sorigin',
] as const;
const FILTER_KEYS = ['q', 'family', 'types', 'link', 'target', 'mine', 'by', 'from', 'to', 'ufrom', 'uto'] as const;
const UNCOUNTED = [
  'area',
  'folder',
  'tab',
  'view',
  'q',
  'order',
  'sq',
  'sscope',
  'sfamily',
  'sfrom',
  'sto',
  'ssize',
  'scontent',
  'speriod',
  'ssort',
  'sweaker',
  'ssource',
  'sspace',
  'sby',
  'smine',
  'screated',
  'scfrom',
  'scto',
  'sorigin',
] as const;
const CLEARED_AREA_SEARCH = {
  sq: '',
  sscope: '',
  sfamily: '',
  sfrom: '',
  sto: '',
  ssize: '',
  scontent: '',
  speriod: '',
  ssort: '',
  sweaker: '',
  ssource: '',
  sspace: '',
  sby: '',
  smine: '',
  screated: '',
  scfrom: '',
  scto: '',
  sorigin: '',
} as const;
/** The URL keys of the file search's values (`search`). */
const FILE_SEARCH_URL_KEYS: Readonly<Record<keyof FileSearchValues, (typeof LIST_KEYS)[number]>> = {
  q: 'sq',
  place: 'sscope',
  families: 'sfamily',
  period: 'speriod',
  from: 'sfrom',
  to: 'sto',
  sort: 'ssort',
  weaker: 'sweaker',
  sources: 'ssource',
  spaces: 'sspace',
  uploadedBy: 'sby',
  mine: 'smine',
  created: 'screated',
  createdFrom: 'scfrom',
  createdTo: 'scto',
  origins: 'sorigin',
};
/** The file search's values of the URL values. */
const fileSearchValuesOfUrl = (url: Readonly<Record<(typeof LIST_KEYS)[number], string>>): FileSearchValues => {
  const searchValues = {} as Record<keyof FileSearchValues, string>;
  for (const [valueKey, urlKey] of Object.entries(FILE_SEARCH_URL_KEYS)) searchValues[valueKey as keyof FileSearchValues] = url[urlKey] ?? '';
  return searchValues as FileSearchValues;
};
/** Keys that are a place: a change is a history entry (Back returns), filters are replaced. */
const PLACE_KEYS = ['area', 'folder', 'tab'] as const;

/** A URL key of the manager (`FileManagerProps.urlKeys` renames them for the host's URL). */
export type FileManagerUrlKey = (typeof LIST_KEYS)[number] | 'file' | 'fileTab';
const CLEARED_FILTERS = { q: '', family: '', types: '', link: '', target: '', mine: '', by: '', from: '', to: '', ufrom: '', uto: '' } as const;
const TRASH = 'trash';

const LINK_OPTIONS: readonly FilterOption[] = [
  { value: 'linked', label: m('Linked', { context: 'file-link-filter' }) },
  { value: 'unlinked', label: m('Not linked', { context: 'file-link-filter' }) },
];
const MINE_OPTIONS: readonly FilterOption[] = [{ value: '1', label: m('Me', { context: 'file-uploader-filter' }) }];
/** The orders the filter panel's sort select names (the others are sorted by a column header). */
const ORDER_LABELS: Readonly<Partial<Record<FileListOrder, string>>> = {
  name: m('Name', { context: 'file-order' }),
  created: m('Newest first', { context: 'file-order' }),
  size: m('Largest first', { context: 'file-order' }),
};

/** One row / card of the list: folders of the open folder first, then its files. */
type FileManagerEntry = { kind: 'folder'; folder: FolderView } | { kind: 'file'; file: FileView };

const isFamily = (value: string): value is FileFamily => FILE_FAMILIES.some(family => family === value);

/** `1 file`, `3 files`. */
const filesLabel = (count: number, t: TranslateFn) => t('{count, plural, one {# file} other {# files}}', { count });

const NO_LIST: FileListState = {
  items: [],
  isLoading: false,
  isFetchingMore: false,
  hasMore: false,
  loadMore: () => undefined,
  isError: false,
};
const NO_TARGETS: FileQueryState<LinkTargetsView> = { data: undefined, isLoading: false, isError: false };
/** Stand-ins for the read hooks of a missing capability (stable: the adapter's capabilities never change). */
const useNoTrash = (_query: FileTrashQuery | null): FileListState => NO_LIST;
const NO_TRASH_OVERVIEW: FileTrashOverviewState = { entries: [], areas: [], includesVersions: false, isLoading: false };
const useNoTrashOverview = (_query: unknown): FileTrashOverviewState => NO_TRASH_OVERVIEW;
const useNoLinkTargets = (_query: LinkTargetsQuery | null): FileQueryState<LinkTargetsView> => NO_TARGETS;
const NO_UPLOADERS: FileQueryState<FileUploadersView> = { data: undefined, isLoading: false, isError: false };
const useNoUploaders = (_query: FileUploadersQuery | null): FileQueryState<FileUploadersView> => NO_UPLOADERS;
const NO_TYPE_COUNTS: FileQueryState<FileTypeCountsView> = { data: undefined, isLoading: false, isError: false };
const useNoTypeCounts = (_query: FileListQuery | null): FileQueryState<FileTypeCountsView> => NO_TYPE_COUNTS;
const NO_AREA_SEARCH = { groups: [] } as const;
const useNoAreaSearch = (_request: unknown) => NO_AREA_SEARCH;
const NO_FILE_SEARCH: FileSearchState = { places: {} };
const useNoFileSearch = (_request: unknown): FileSearchState => NO_FILE_SEARCH;

/** The name cell of a file row: drags the file (or the selection it belongs to). */
const FileNameCell = ({ file, dragItem }: { file: FileView; dragItem: FileDragItem | null }) => {
  const drag = useFileDraggable(dragItem);
  return (
    <span className={cn('flex min-w-0', drag.isDragging && 'opacity-50')} {...drag.dragProps}>
      <FileNameText name={file.name} className="font-semibold" />
    </span>
  );
};

/** The name cell of a folder row: drags the folder (with its subtree) and takes drops into it. */
const FolderNameCell = ({ folder, draggable, dropTarget }: { folder: FolderView; draggable: boolean; dropTarget: FileDropTarget | null }) => {
  const drag = useFileDraggable(draggable ? { kind: 'folder', folder } : null);
  const drop = useFileDropTarget(dropTarget);
  return (
    <span
      className={cn(
        '-mx-2 -my-1 flex min-w-0 rounded-md px-2 py-1 font-semibold',
        drop.isCandidate && DROP_CANDIDATE_CLASS,
        drop.isOver && DROP_ACTIVE_CLASS,
        drag.isDragging && 'opacity-50'
      )}
      {...drag.dragProps}
      {...drop.dropProps}
    >
      <FileNameText name={folder.name} />
    </span>
  );
};

/** `“Report.pdf”`, `3 files`, `the folder “Reports”` — dialog titles and toasts of a move. */
const dragItemLabel = (item: FileDragItem, t: TranslateFn): string =>
  item.kind === 'folder'
    ? t('the folder “%name%”', { replacements: { name: item.folder.name } })
    : item.files.length === 1
      ? t('“%name%”', { replacements: { name: item.files[0]?.name ?? '' } })
      : filesLabel(item.files.length, t);

const flattenLinkTargets = (targets: readonly LinkTargetView[]): LinkTargetView[] =>
  targets.flatMap(target => [target, ...flattenLinkTargets(target.children ?? [])]);

/** A link tab: the files linked to one target; uploads get that link. */
export interface FileManagerContext {
  linkTarget: FileLinkRef;
  /** `Project “Summer”` — the crumb and the drop hint. */
  label: string;
}

/** What the area settings slot gets. */
export interface FileAreaSettingsSlotProps {
  open: boolean;
  onClose: () => void;
  areaKey: FileAreaKey;
  area: FileAreaView | undefined;
}

/** What the area maintenance slot gets (a purge button, a usage link next to the page actions). */
export interface FileAreaMaintenanceSlotProps {
  areaKey: FileAreaKey;
  area: FileAreaView | undefined;
  inTrash: boolean;
}

/** What the overview slot gets (`renderOverview`: the page while no area is open). */
export interface FileOverviewSlotProps {
  /** Opens an area (its root). */
  onSelectArea: (areaKey: FileAreaKey) => void;
}

/** What the area header slot gets (`renderAreaHeader`: above the open area's folder bar). */
export interface FileAreaHeaderSlotProps {
  areaKey: FileAreaKey;
  area: FileAreaView | undefined;
  /** Loads the open folder's list and the folders again (a "refresh" of a live source). */
  refresh?: () => void;
}

/** The navigator of a manager with many areas (`FileManagerProps.navigator`). */
export type FileAreaNavigatorOptions = Pick<FolderTreeNavigator, 'sections' | 'groups' | 'collapseAbove' | 'footer' | 'bottom' | 'showOverviewEntry'>;

/** What the area picker slot gets (it replaces the tree's area roots). */
export interface FileAreaPickerSlotProps {
  areas: readonly FileAreaRefView[];
  areaKey: FileAreaKey;
  onSelectArea: (areaKey: FileAreaKey) => void;
}

/**
 * The table columns a compact manager leaves out (a canvas, a narrow pane): what the icon, the file's own view or the
 * full screen says anyway, so name, status, size and the row's actions fit without scrolling sideways.
 */
const COMPACT_HIDDEN_COLUMN_IDS: ReadonlySet<string> = new Set(['kind', 'extension', 'links', 'uploader', 'created', 'updated', 'deleted']);

/** The table's cells (board DS-15): 44 px rows, one line. */
const ROW_CELL_CLASS = 'h-11 py-0 whitespace-nowrap';
/** The table's header cells: 40 px, 12 / 600 in sentence case; the arrow only on the sorted column. */
const HEADER_CELL_CLASS = cn(
  'h-10 text-xs font-semibold tracking-normal normal-case',
  // the sort arrow only on the sorted column; the select-all checkbox (a button too) keeps its check / minus (DS-25)
  '[&_button]:font-semibold [&_button]:normal-case [&[aria-sort]_button]:font-bold [&:not([aria-sort])_button:not([role=checkbox])_svg]:hidden'
);
/**
 * The selection run of a table row: one surface per run over the full row width, square like a table
 * row (no rounded corners in the table), no divider inside the run. `single` / `start` / `middle` /
 * `end` stay as hooks; the compact list (`FileCompactList`) and the tiles keep their rounded selection.
 */
const TABLE_RUN_CLASS = {
  base: 'data-[state=selected]:bg-transparent hover:bg-transparent border-transparent [&>td]:bg-file-selection [&:hover>td]:bg-file-selection-strong',
  single: '',
  start: '',
  middle: '',
  end: '',
} as const;
/** An unselected row: the hover tint over the full row, square like the selection. */
const TABLE_ROW_CLASS = 'hover:bg-transparent [&:hover>td]:bg-tint';

export interface FileManagerProps {
  /** The API binding; keep its identity (and its capabilities') stable. */
  adapter: FileManagerAdapter;
  /** The areas this manager shows; the first is the default. More than one → the tree's roots (unless `renderAreaPicker`). */
  areas: readonly FileAreaRefView[];
  /** The open area, controlled (a host picker); without it the area lives in the URL state (`area`). */
  areaKey?: FileAreaKey;
  onAreaKeyChange?: (areaKey: FileAreaKey) => void;
  /**
   * `page`: a full-height page with its header; `embedded`: inside a detail tab (header-less); `compact`: a narrow
   * surface that gives the height (a canvas beside a chat, a pane) — no folder tree and no quota, folders are walked
   * through the list and the breadcrumbs, and a file opens in place (`FileViewer`, with a way back) instead of in the
   * drawer. Every control still appears by the reader's rights.
   */
  variant?: 'page' | 'embedded' | 'compact';
  /**
   * `variant="page"` only: a full-height tool frame (`PageFrame fill`): from `md` exactly the room the chrome leaves,
   * tree and list scrolling inside. Default: the page flows in the window's scroll (tree and list at their natural
   * height).
   */
  fill?: boolean;
  /**
   * Where the manager starts when the host passes no URL adapters: the state by URL key (`{ folder: '12' }`, `{ file:
   * '7' }`; with `urlKeys` the host's names). Read once.
   */
  initialState?: Readonly<Record<string, string>>;
  title?: ReactNode;
  description?: ReactNode;
  /** Extra page actions left of "Upload files". */
  headerActions?: ReactNode;
  /** A link tab (no folders, linked files only, uploads get the link; capability `links`). */
  context?: FileManagerContext;
  /** The reader may write here (default `true`). */
  canWrite?: boolean;
  /** Writes allowed on this server; default from `WriteAccessProvider`. */
  writesAllowed?: boolean;
  writeLockedMessage?: string;
  /** The host's URL adapters (`useNextUrlStateAdapter`, `useNextDrawerUrlAdapter`); component state otherwise. */
  urlStateAdapter?: UrlStateAdapter;
  drawerUrlAdapter?: EntityDrawerUrlAdapter;
  /** The first view: cards (`grid`), the table, or the compact list (`compact`, one 30 px row per entry). */
  defaultView?: FileManagerView;
  /**
   * The `localStorage` key the view, the sort and the columns per view are remembered under (a host builds it with its
   * `AdminUiProvider storageKey('file-manager', <id>)`); default `ddd-admin-ui.file-manager.files`, `null` remembers
   * nothing. The remembered view is the default; `?view=` wins for the visit and changes it only when the person switches.
   */
  preferencesStorageKey?: string | null;
  /**
   * The pictures of the grid (tiles) that load at once; the others wait for a slot, near the viewport only (the lazy
   * loading stays). A failed picture is asked again after 1 s, 2 s, 5 s and 10 s before it shows its icon. Default 8
   * (`DEFAULT_IMAGE_LOAD_CONCURRENCY`); `null` = no cap.
   */
  imageLoadConcurrency?: number | null;
  /**
   * How the tiles of the grid (and the trash's cards and the file search's picture tiles) draw their pictures:
   * `contain` (default) the whole picture centred on the tile's ground, never cut, also the whole first page of a PDF
   * or Office file; `cover` the earlier look, the picture fills the 4:3 box and is cut (a page keeps its top).
   */
  tileImageFit?: FileTileImageFit;
  /** Default 8. */
  maxFolderDepth?: number;
  /** pdf.js from the host for the PDF preview. */
  loadPdfJs?: PdfJsLoader;
  /** A highlighter of the host for the preview of source files (loaded on the first one shown). */
  loadCodeHighlighter?: CodeHighlighterLoader;
  /** Draws a Markdown file as markup in the preview (`MarkdownPreview untrusted` of ./markdown); without it its source. */
  renderMarkdown?: MarkdownFileRenderer;
  /** The area's settings (a drawer of the host): the manager adds an "Area settings" button that opens it. */
  renderAreaSettings?: (props: FileAreaSettingsSlotProps) => ReactNode;
  /** Host controls next to the page actions (a purge, a usage link). */
  renderAreaMaintenance?: (props: FileAreaMaintenanceSlotProps) => ReactNode;
  /** A host picker of the areas above the list (grouped, searchable); the tree then shows the open area only. */
  renderAreaPicker?: (props: FileAreaPickerSlotProps) => ReactNode;
  /** The label of an event type in the drawer's activity (`null` = the built-in label or the type). */
  formatEventType?: (type: string) => string | null | undefined;
  /**
   * The URL parameter names of the manager's state, when the host's differ (`{ area: 'space', folder: 'path', order:
   * 'sort' }`). Keys: `area`, `folder` (a path `/a/b`; a folder id still works), `tab` (`trash`), `view`, `q`, the
   * filters, `order`, `file` (the details drawer) and `fileTab` (the drawer's `accesses` tab).
   */
  urlKeys?: Partial<Record<FileManagerUrlKey, string>>;
  /** A notice above the list when the reader may not write here (a read-only space). */
  readOnlyNotice?: ReactNode;
  /**
   * The link "Copy link" writes (default: this page with the area, the path and the file in the URL keys). `fileId` is
   * set for a file.
   */
  buildLink?: (target: { areaKey: FileAreaKey; path: string; fileId: FileItemId | null }) => string;
  /**
   * The areas as a navigator on the left (`page`, from `md`): sections, groups collapsed above a count, connections
   * with their areas and states, a filter field; the open area's folders under its row. `renderAreaPicker` is then
   * drawn only below `md`.
   */
  navigator?: FileAreaNavigatorOptions;
  /**
   * The page while no area is open (the URL names none): an overview of the areas. With it the manager opens on the
   * overview instead of the first area, the navigator gets an "Overview" row, and opening an area always writes it to
   * the URL (Back returns to the overview).
   */
  renderOverview?: (props: FileOverviewSlotProps) => ReactNode;
  /** The head of the open area above its file list, right of the tree (who it belongs to, its state, the reader's rights). */
  renderAreaHeader?: (props: FileAreaHeaderSlotProps) => ReactNode;
  /**
   * The open area cannot be read right now (an expired connection): what it returns (not `null`) is drawn instead of
   * the toolbar and the file list; the tree and the header stay.
   */
  renderAreaLock?: (props: FileAreaHeaderSlotProps) => ReactNode;
  /**
   * A search over every area: a field "Search in all places" in the page header (`/` focuses it); while it holds
   * words or a filter the main column shows the groups of `useAreaSearch`, one per area.
   *
   * @deprecated Pass `search` (the file search: one field, the place as tabs, one list best first); with both,
   *   `search` wins. Kept working for hosts without `search`.
   */
  areaSearch?: FileAreaSearchOptions;
  /**
   * The file search (boards SU-A1 … SU-R1): one field that always looks at names, content and meaning; the place is a
   * tab bar under it (the open folder with its subfolders, the area, all areas, connected drives, each with its count;
   * Tab widens), one list best first with the reason and the marked words at each hit, a preview beside it, filters as
   * buttons with counts, a start panel while the field is empty (recent searches, quick filters, keys, recently
   * opened). `/` or ⌘/Ctrl+K focus it. It replaces `areaSearch` and the Here / Everywhere switch: with both, `search`
   * wins.
   */
  search?: FileSearchOptions;
  /**
   * The host's entries of an area's context menu (a right click on the navigator's row, after Open, Copy link and Area
   * settings): delete the area, rename it, … Keep it stable (`useCallback`).
   */
  areaMenuActions?: (area: FileAreaRefView) => readonly FileAreaMenuAction[];
  /**
   * The head of the open area (boards DS-10 / DS-12): what it returns (not `null`) is drawn on the page ground
   * instead of the page title — the type tile, the eyebrow, the title with its chips, the facts, the host's actions —
   * and the manager adds New folder, Upload files, the import sources, the area settings, the path as pill crumbs and
   * the usage. The toolbar then stands on the ground too (one search with Here / Everywhere, the type menu, the Filter
   * popover, active filters as chips, the view switch) and the list card shows its states (empty, no results, error,
   * loading). Not with `variant="compact"` or a link tab (`context`).
   */
  areaHead?: (props: FileAreaHeaderSlotProps) => FileAreaHeadView | null;
}

/** The views of the list: cards, the table, the compact list (`?view=compact`). */
export type FileManagerView = 'grid' | 'table' | 'compact';
const COMPACT_VIEW = { value: 'compact', label: m('Compact list'), icon: <ListTree /> } as const;
const EXTRA_VIEWS = [COMPACT_VIEW];

/** `https://host/page?area=…&folder=/a/b&file=12` — this page at one location, every other parameter dropped. */
const defaultLocationLink = (
  keys: Readonly<Record<'area' | 'folder' | 'file', string>>,
  target: { areaKey: FileAreaKey | null; path: string; fileId: FileItemId | null }
): string => {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (target.areaKey !== null && target.areaKey !== '') url.searchParams.set(keys.area, String(target.areaKey));
  if (target.path !== '' && target.path !== '/') url.searchParams.set(keys.folder, target.path);
  if (target.fileId !== null) url.searchParams.set(keys.file, String(target.fileId));
  return url.toString();
};

/**
 * The file manager: folder tree + breadcrumbs + quota, grid / table of folders and files, search and filters in the URL
 * state, drag and drop upload with a per-file progress tray, drag and drop moves of files (with the selection) and
 * folders onto folders, breadcrumbs and other areas, bulk move / link / download / delete, the dialogs, the details
 * drawer (`?file=`) and the trash. Everything API-specific comes through the `adapter` and its capabilities.
 */
export const FileManager = (props: FileManagerProps) => (
  <ImageLoadQueueProvider maxConcurrent={props.imageLoadConcurrency === undefined ? DEFAULT_IMAGE_LOAD_CONCURRENCY : props.imageLoadConcurrency}>
    <FileManagerBody key={fileManagerAdapterKindOf(props.adapter)} {...props} />
  </ImageLoadQueueProvider>
);

/** The body of {@link FileManager}; keyed by the adapter's kind, so another kind of adapter mounts a fresh body. */
const FileManagerBody = ({
  adapter,
  areas,
  areaKey: controlledAreaKey,
  onAreaKeyChange,
  variant = 'page',
  fill = false,
  initialState,
  title,
  description,
  headerActions,
  context,
  canWrite = true,
  writesAllowed: writesAllowedProp,
  writeLockedMessage,
  urlStateAdapter,
  drawerUrlAdapter,
  defaultView: defaultViewProp = 'grid',
  preferencesStorageKey = DEFAULT_FILE_LIST_PREFERENCES_KEY,
  maxFolderDepth = MAX_FOLDER_DEPTH,
  tileImageFit = DEFAULT_FILE_TILE_IMAGE_FIT,
  loadPdfJs,
  loadCodeHighlighter,
  renderMarkdown,
  renderAreaSettings,
  renderAreaMaintenance,
  renderAreaPicker,
  formatEventType,
  urlKeys,
  readOnlyNotice,
  buildLink,
  navigator,
  renderOverview,
  renderAreaHeader,
  renderAreaLock,
  areaSearch: legacyAreaSearch,
  search,
  areaMenuActions,
  areaHead,
}: FileManagerProps) => {
  // the file search replaces the search over every area and its Here / Everywhere switch
  const areaSearch = search ? undefined : legacyAreaSearch;
  const { t } = useTranslate();
  const memory = useMemoryUrlState(initialState);
  const compact = variant === 'compact';
  const pageFill = variant === 'page' && fill;
  const urlKeysText = JSON.stringify(urlKeys ?? {});
  const renamedKeys = useMemo<Record<string, string>>(() => JSON.parse(urlKeysText) as Record<string, string>, [urlKeysText]);
  const baseUrlAdapter = urlStateAdapter ?? memory.urlStateAdapter;
  const listUrlAdapter = useMemo(() => renameUrlStateKeys(baseUrlAdapter, renamedKeys), [baseUrlAdapter, renamedKeys]);
  const listState = useUrlListState(LIST_KEYS, { adapter: listUrlAdapter, uncounted: UNCOUNTED, pushKeys: PLACE_KEYS });
  const { values, debounced, setValue, setValues } = listState;
  const drawerAdapter = drawerUrlAdapter ?? memory.drawerUrlAdapter;
  const fileKey = renamedKeys.file ?? 'file';
  const fileTabKey = renamedKeys.fileTab ?? 'fileTab';
  const drawer = useEntityDrawer({ adapter: drawerAdapter, editKey: fileKey, createKey: 'newFile' });
  const drawerTab = drawerAdapter.get(fileTabKey) === 'accesses' ? 'accesses' : 'changes';
  const setDrawerTab = useCallback((tab: 'changes' | 'accesses') => drawerAdapter.replace({ [fileTabKey]: tab === 'accesses' ? tab : null }), [drawerAdapter, fileTabKey]);
  const clipboard = useCopyToClipboard();
  const [editingPath, setEditingPath] = useState(false);
  const [locationMiss, setLocationMiss] = useState<string | null>(null);
  const actions = adapter.useActions();
  const fileTransfers = useFileTransfers();
  const capabilities = useMemo(() => withFileTransfers(adapter.capabilities, fileTransfers), [adapter.capabilities, fileTransfers]);
  const [openImportSourceKey, setOpenImportSourceKey] = useState<string | null>(null);
  const [exportRequest, setExportRequest] = useState<{ targetKey: string; files: readonly FileView[]; skipped: readonly FileView[] } | null>(null);
  /** An export of the files the target takes of `chosen`; the others are skipped and named after the copy. */
  const requestExport = (target: FileExportTarget, chosen: readonly FileView[]) => {
    const files = filesForExportTarget(target, chosen);
    const taken = new Set(files.map(file => String(file.id)));
    setExportRequest({ targetKey: target.key, files, skipped: chosen.filter(file => !file.isFolder && !taken.has(String(file.id))) });
  };
  const features = useMemo(() => resolveFileManagerFeatures(capabilities, actions), [capabilities, actions]);
  const useTrash = capabilities?.trash?.useTrash ?? useNoTrash;
  const useTrashOverview = capabilities?.trash?.useTrashOverview ?? useNoTrashOverview;
  const linksCapability = capabilities?.links;
  const useLinkTargets = linksCapability?.useLinkTargets ?? useNoLinkTargets;
  const linkKinds = linksCapability?.kinds;
  const workingCopyLabel = features.workingCopy ? (capabilities?.workingCopy?.label ?? t('Unsaved changes')) : undefined;
  const confirm = useConfirm();
  const writeAccess = useWriteAccess();
  const writesAllowed = writesAllowedProp ?? writeAccess.allowed;
  const lockedMessage = writeLockedMessage ?? writeAccess.reason ?? t('Writes are switched off on this server.');
  const [treeSheetOpen, setTreeSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const listPreferences = useFileListPreferences(context ? null : preferencesStorageKey);
  // the view the person picked last is the default; the URL's `view` wins for this visit
  const defaultView: FileManagerView = listPreferences.preferences.view ?? defaultViewProp;
  const displayMode: FileManagerView = values.view === 'grid' || values.view === 'table' || values.view === 'compact' ? values.view : defaultView;
  const compactList = displayMode === 'compact';

  // ─── Where we are ──────────────────────────────────────────────────────────────────────────────────────────────
  const requestedAreaKey = controlledAreaKey ?? (values.area !== '' ? values.area : undefined);
  // with an overview the manager opens on it while the URL names no area (or one the reader does not have)
  const requestedArea = areas.find(candidate => requestedAreaKey !== undefined && String(candidate.key) === String(requestedAreaKey));
  // the trash over every area opens without an area where the manager has an overview (filter: every area)
  const trashWithoutArea = features.trashOverview && !context && values.tab === TRASH && renderOverview !== undefined && requestedArea === undefined;
  const showOverview = renderOverview !== undefined && !context && !compact && requestedArea === undefined && !trashWithoutArea;
  const area = showOverview || trashWithoutArea ? undefined : (requestedArea ?? areas[0]);
  const areaKey: FileAreaKey = area?.key ?? '';
  // an area outside the trash over every area (a connected drive) still offers that trash, opened without an area
  const trashOutsideArea = area?.trashExcluded === true && renderOverview !== undefined && !context && !onAreaKeyChange;
  const rootLabel = area?.name ?? t('Files', { context: 'files-label' });
  const areaQuery = adapter.useArea(areaKey);
  const areaData = areaQuery.data;
  const foldersQuery = adapter.useFolders(areaKey);
  const folders = foldersQuery.data ?? [];
  // `tab=trash`; an older `folder=trash` still opens it.
  const inTrash = features.trash && !context && (values.tab === TRASH || values.folder === TRASH);
  const requestedFolder = context || inTrash || values.folder === '' || values.folder === TRASH ? null : values.folder;
  const knownFolderId = requestedFolder === null ? null : folderIdOfParam(folders, requestedFolder);
  // A path or id that is not (or no longer) in the tree falls back to the root once the tree is in (the miss is shown).
  const currentFolderId: FileItemId | null =
    requestedFolder === null
      ? null
      : knownFolderId !== undefined
        ? knownFolderId
        : foldersQuery.data
          ? null
          : /^\d+$/.test(requestedFolder)
            ? Number(requestedFolder)
            : null;
  const location: FileLocation = inTrash ? { kind: 'trash' } : { kind: 'folder', folderId: currentFolderId };
  const path = useMemo(() => folderPath(folders, currentFolderId), [folders, currentFolderId]);
  const currentFolderName = path.at(-1)?.name ?? rootLabel;

  const areaEnabled = areaData?.isEnabled ?? true;
  const canWriteHere = canWrite && areaEnabled;
  const editable = canWriteHere && writesAllowed;
  const retentionDays = areaData?.trashRetentionDays ?? null;
  // "refresh" of the head (a live source): the list and the folders again (the list is read below, so through a ref)
  const refetchListRef = useRef<(() => void) | undefined>(undefined);
  const refreshArea = useCallback(() => {
    refetchListRef.current?.();
    foldersQuery.refetch?.();
  }, [foldersQuery]);
  // the head of the open area (board DS-10): it replaces the page title, the folder bar and the list card's toolbar
  const areaHeadView: FileAreaHeadView | null = areaHead && area && !compact && !context ? areaHead({ areaKey, area: areaData, refresh: refreshArea }) : null;
  const headMode = areaHeadView !== null;

  // ─── The request ───────────────────────────────────────────────────────────────────────────────────────────────
  const q = debounced.q.trim();
  const family = features.familyFilter && isFamily(debounced.family) ? debounced.family : undefined;
  // a filter the open area does not offer (a URL kept from another area, e.g. a type in a connected drive) is no
  // filter here: it neither narrows the list nor shows a chip
  const supportsFilterKey = (key: string): boolean => {
    switch (key) {
      case 'family':
        return features.familyFilter;
      case 'types':
        return features.typesFilter;
      case 'link':
      case 'target':
        return Boolean(features.links);
      case 'mine':
        return features.uploadedByMeFilter;
      case 'by':
        return features.uploadedByFilter;
      case 'from':
      case 'to':
        return features.createdFilter;
      case 'ufrom':
      case 'uto':
        return features.updatedFilter;
      default:
        return true;
    }
  };
  const filterActive = q !== '' || FILTER_KEYS.some(key => key !== 'q' && supportsFilterKey(key) && debounced[key] !== '');
  // the sort: the URL's, else the one this view remembers, else the first order with its default direction
  const firstOrder: FileListOrder = features.orders[0] ?? 'name';
  const sort: FileListSort = parseFileListSort(debounced.order, features.orders) ??
    (listPreferences.preferences.views[displayMode]?.sort && features.orders.includes(listPreferences.preferences.views[displayMode].sort.orderBy)
      ? listPreferences.preferences.views[displayMode].sort
      : { orderBy: firstOrder, direction: defaultFileSortDirectionOf(firstOrder) });
  const order: FileListOrder = sort.orderBy;
  const typeFilters = features.typesFilter ? parseFileTypeFilters(debounced.types) : [];
  const typeRequest = fileTypeFilterRequestOf(typeFilters);
  /** Sorts the list (a column header): into the URL and remembered for this view. */
  const changeSort = useCallback(
    (next: FileListSort) => {
      listPreferences.rememberSort(displayMode, next);
      setValue('order', formatFileListSort(next));
    },
    [listPreferences, displayMode, setValue]
  );
  const targetFilter = useMemo<FileLinkRef | undefined>(() => {
    if (!features.links || debounced.target === '') return undefined;
    const separator = debounced.target.indexOf(':');
    if (separator <= 0) return undefined;
    const id = debounced.target.slice(separator + 1);
    return { kind: debounced.target.slice(0, separator), id: /^\d+$/.test(id) ? Number(id) : id };
  }, [features.links, debounced.target]);
  // search and filters look into the open folder and below it (adapter `filters.subtree`), else into every folder
  const subtreeScope = capabilities?.filters?.subtree === true && !context;
  // the breadcrumb's tail while searching: the open folder (with its subfolders) or every folder
  const searchTrailLabel =
    subtreeScope && currentFolderId !== null
      ? t('Search results in “%name%”', { context: 'file-search', replacements: { name: currentFolderName } })
      : t('Search results in all folders');
  const query = useMemo<FileListQuery>(
    () => ({
      areaKey,
      // plain browsing shows one folder
      folderId: context ? undefined : filterActive ? (subtreeScope ? (currentFolderId ?? 'root') : undefined) : (currentFolderId ?? 'root'),
      recursive: filterActive && subtreeScope ? true : undefined,
      q: q || undefined,
      family: typeRequest.families ? undefined : family,
      families: typeRequest.families,
      typeFilters: typeFilters.length > 0 ? typeFilters : undefined,
      linkTarget: context?.linkTarget ?? targetFilter,
      linked: (features.links && debounced.link === 'linked') || undefined,
      unlinked: (features.links && debounced.link === 'unlinked') || undefined,
      uploadedByMe: (features.uploadedByMeFilter && debounced.mine === '1') || undefined,
      createdFrom: (features.createdFilter && debounced.from) || undefined,
      createdTo: (features.createdFilter && debounced.to) || undefined,
      updatedFrom: (features.updatedFilter && debounced.ufrom) || undefined,
      updatedTo: (features.updatedFilter && debounced.uto) || undefined,
      uploadedBy: (features.uploadedByFilter && debounced.by) || undefined,
      orderBy: sort.orderBy,
      orderDirection: sort.direction,
    }),
    [areaKey, context, filterActive, subtreeScope, currentFolderId, q, family, typeRequest.families, typeFilters, targetFilter, features, debounced, sort]
  );
  const files = adapter.useFiles(inTrash || !area ? null : query);
  // the trash over every area replaces the area's own trash list (its filter starts with the open area)
  const trashOverviewActive = inTrash && features.trashOverview;
  const [trashFilterChoice, setTrashFilterChoice] = useState<{ openAreaKey: string; filter: FileTrashAreaFilter } | null>(null);
  const trashFilter = trashFilterChoice && trashFilterChoice.openAreaKey === String(areaKey) ? trashFilterChoice.filter : initialTrashAreaFilterOf(areaKey);
  const trashOverview = useTrashOverview(trashOverviewActive ? { areaKey: trashFilter } : null);
  const trash = useTrash(inTrash && area && !trashOverviewActive ? { areaKey } : null);
  const list = inTrash ? trash : files;
  refetchListRef.current = list.refetch;
  const linkTargets = useLinkTargets(area && !context && features.links ? { areaKey } : null);
  // the type menu's numbers (DS-16), only while it is open: the list a choice would give (a type filter looks into
  // the open folder and below it, or into every folder), so the query without the type fields and the order
  const useTypeCounts = capabilities?.filters?.useTypeCounts ?? useNoTypeCounts;
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const typeCountsQuery = useMemo<FileListQuery>(
    () => ({
      ...query,
      folderId: subtreeScope ? (currentFolderId ?? 'root') : undefined,
      recursive: subtreeScope ? true : undefined,
      family: undefined,
      families: undefined,
      typeFilters: undefined,
      orderBy: undefined,
      orderDirection: undefined,
    }),
    [query, subtreeScope, currentFolderId]
  );
  const typeCounts = useTypeCounts(headMode && features.typesFilter && area && !inTrash && typeMenuOpen ? typeCountsQuery : null);
  // the choices of "Uploaded by" (head mode's Filter popover): everyone who uploaded below the open folder
  const useUploaders = capabilities?.filters?.useUploaders ?? useNoUploaders;
  // the uploaders only once the filter popover was opened or a chip names one (no request on every visit)
  const [uploadersWanted, setUploadersWanted] = useState(false);
  const uploaders = useUploaders(
    headMode && features.uploadedByFilter && area && !inTrash && (uploadersWanted || Boolean(values.by))
      ? { areaKey, folderId: currentFolderId ?? 'root', recursive: true }
      : null
  );

  const navigate = useCallback(
    (next: FileLocation) => {
      setValues(
        next.kind === 'trash'
          ? { tab: TRASH, folder: '', ...(trashOutsideArea ? { area: '' } : {}) }
          : { tab: '', folder: folderParamOf(folders, next.folderId) || (next.folderId === null ? '' : String(next.folderId)) }
      );
      setLocationMiss(null);
      setEditingPath(false);
      setTreeSheetOpen(false);
    },
    [setValues, folders, trashOutsideArea]
  );
  const selectArea = useCallback(
    (key: FileAreaKey) => {
      if (onAreaKeyChange) {
        onAreaKeyChange(key);
        setValues({ folder: '', tab: '' });
      } else if (renderOverview) {
        // `''` = the overview; every area is named in the URL, so Back returns to the overview
        setValues({ area: String(key), folder: '', tab: '', ...CLEARED_AREA_SEARCH });
      } else {
        setValues({ area: String(key) === String(areas[0]?.key) ? '' : String(key), folder: '', tab: '', ...CLEARED_AREA_SEARCH });
      }
      setLocationMiss(null);
      setTreeSheetOpen(false);
    },
    [onAreaKeyChange, setValues, areas, renderOverview]
  );
  const selectOverview = useCallback(() => {
    setValues({ area: '', folder: '', tab: '', ...CLEARED_AREA_SEARCH });
    setLocationMiss(null);
    setTreeSheetOpen(false);
  }, [setValues]);

  // ─── The search over every area ────────────────────────────────────────────────────────────────────────────────
  const areaSearchValues = useMemo<FileAreaSearchValues>(
    () => ({ q: debounced.sq, scope: debounced.sscope, family: debounced.sfamily, from: debounced.sfrom, to: debounced.sto, size: debounced.ssize, content: debounced.scontent }),
    [debounced.sq, debounced.sscope, debounced.sfamily, debounced.sfrom, debounced.sto, debounced.ssize, debounced.scontent]
  );
  const areaSearchRequest = useMemo(() => fileAreaSearchRequestOf(areaSearchValues, areaSearch), [areaSearchValues, areaSearch]);
  const useAreaSearch = areaSearch?.useAreaSearch ?? useNoAreaSearch;
  const areaSearchState = useAreaSearch(compact || context ? null : areaSearchRequest);
  const showAreaSearch = areaSearchRequest !== null && !compact && !context;
  const areaSearchInputRef = useRef<HTMLInputElement>(null);

  // ─── The file search (`search`): one field, the place as tabs, one list best first ──────────────────────────────
  const fileSearchOn = search !== undefined && !compact && !context;
  const [fileSearchOpen, setFileSearchOpen] = useState(false);
  const fileSearchInputRef = useRef<HTMLInputElement>(null);
  const [declinedRecognizedFilters, setDeclinedRecognizedFilters] = useState<readonly string[]>([]);
  // recognised filters taken into the filters: their words left the field, their chip gives them back
  const [appliedRecognizedFilters, setAppliedRecognizedFilters] = useState<readonly FileSearchRecognizedFilterView[]>([]);
  // "Search for X instead": the words as typed, until they change
  const [literalQueryFor, setLiteralQueryFor] = useState<string | null>(null);
  // a closed search (no words, no filter) forgets what was taken in or back
  const fileSearchEmpty =
    values.sq.trim() === '' && values.sfamily === '' && values.speriod === '' && values.sby === '' && values.smine === '' && values.screated === '' && values.sorigin === '';
  useEffect(() => {
    if (!fileSearchEmpty) return;
    setDeclinedRecognizedFilters([]);
    setAppliedRecognizedFilters([]);
  }, [fileSearchEmpty]);
  const fileSearchValues = useMemo<FileSearchValues>(() => fileSearchValuesOfUrl(values), [values]);
  // the choices of the source and space filter: the connected drives the host names, every other area is ours
  const connectedDriveKeyList = search?.filters?.sources?.connectedDriveKeys;
  const fileSearchSources = useMemo<FileSearchSourcesView>(() => {
    const driveKeys = new Set((connectedDriveKeyList ?? []).map(String));
    return {
      ownSpaces: areas.filter(entry => !driveKeys.has(String(entry.key))).map(entry => ({ key: String(entry.key), label: entry.name })),
      connectedDrives: areas.filter(entry => driveKeys.has(String(entry.key))).map(entry => ({ key: String(entry.key), label: entry.name })),
    };
  }, [areas, connectedDriveKeyList]);
  const fileSearchSourcesInput = useMemo(
    () => ({
      ownSpaceKeys: search?.filters?.spaces || search?.filters?.sources ? fileSearchSources.ownSpaces.map(entry => entry.key) : [],
      connectedDriveKeys: search?.filters?.sources ? fileSearchSources.connectedDrives.map(entry => entry.key) : [],
    }),
    [fileSearchSources, search?.filters?.spaces, search?.filters?.sources]
  );
  const fileSearchSourceSelection = useMemo(
    () => fileSearchSourceSelectionOf({ sources: debounced.ssource, spaces: debounced.sspace }, fileSearchSourcesInput),
    [debounced.ssource, debounced.sspace, fileSearchSourcesInput]
  );
  // a folder of the URL whose tree is still loading: the folder place (a reload searches where it searched before)
  const folderPending = requestedFolder !== null && knownFolderId === undefined && !foldersQuery.data;
  const fileSearchPlaces = useMemo(
    () =>
      fileSearchPlacesOf({
        hasOpenFolder: (currentFolderId !== null || folderPending) && !inTrash,
        hasSeveralAreas: areas.length > 1,
        hasConnectedDrives: Boolean(search?.connectedDrives),
        sources: fileSearchSourceSelection,
      }),
    [currentFolderId, folderPending, inTrash, areas.length, search?.connectedDrives, fileSearchSourceSelection]
  );
  const fileSearchRequest = useMemo(
    () =>
      fileSearchOn && !folderPending
        ? fileSearchRequestOf(fileSearchValuesOfUrl(debounced), {
              places: fileSearchPlaces,
              sources: fileSearchSourceSelection,
              areaKey: area ? areaKey : null,
              folderId: currentFolderId,
              declinedRecognizedFilters,
              literalQuery: literalQueryFor !== null && literalQueryFor.trim() === debounced.sq.trim(),
            })
        : null,
    [fileSearchOn, folderPending, debounced, fileSearchPlaces, fileSearchSourceSelection, area, areaKey, currentFolderId, declinedRecognizedFilters, literalQueryFor]
  );
  const useFileSearch = search?.useFileSearch ?? useNoFileSearch;
  const fileSearchState = useFileSearch(fileSearchRequest);
  const fileSearchActive = fileSearchOn && (fileSearchOpen || fileSearchRequest !== null || values.sq !== '');
  const setFileSearchValues = useCallback(
    (patch: Partial<FileSearchValues>) => {
      const next: Partial<Record<(typeof LIST_KEYS)[number], string>> = {};
      for (const [key, value] of Object.entries(fileSearchValuesPatchOf(patch, fileSearchValues, fileSearchPlaces))) {
        next[FILE_SEARCH_URL_KEYS[key as keyof FileSearchValues]] = value ?? '';
      }
      setValues(next);
    },
    [setValues, fileSearchValues, fileSearchPlaces]
  );
  // a recognised filter the manager has a filter for (a type, a changed range) is taken in: its words leave the field
  const recognizedOfAnswer = fileSearchRequest ? fileSearchState.places[fileSearchRequest.place]?.recognizedFilters : undefined;
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on a new answer only, the values are read as they are
  useEffect(() => {
    const filterKeyOf = (filter: FileSearchRecognizedFilterView) => `${filter.filterName}:${filter.value}`;
    const taken = new Set([...declinedRecognizedFilters, ...appliedRecognizedFilters.map(filterKeyOf)]);
    for (const filter of recognizedOfAnswer ?? []) {
      if (taken.has(filterKeyOf(filter)) || filter.queryText.trim() === '') continue;
      if (!fileSearchValues.q.toLowerCase().includes(filter.queryText.trim().toLowerCase())) continue;
      const patch = fileSearchRecognizedFilterPatchOf(filter, fileSearchValues);
      if (patch === null) continue;
      setAppliedRecognizedFilters(previous => [...previous, filter]);
      setFileSearchValues(patch);
      return;
    }
  }, [recognizedOfAnswer]);
  const declineRecognizedFilter = useCallback(
    (filter: FileSearchRecognizedFilterView) => {
      const key = `${filter.filterName}:${filter.value}`;
      setDeclinedRecognizedFilters(previous => (previous.includes(key) ? previous : [...previous, key]));
      if (appliedRecognizedFilters.some(applied => `${applied.filterName}:${applied.value}` === key)) {
        setAppliedRecognizedFilters(previous => previous.filter(applied => `${applied.filterName}:${applied.value}` !== key));
        setFileSearchValues(fileSearchRecognizedFilterUndoOf(filter, fileSearchValues));
      }
    },
    [appliedRecognizedFilters, fileSearchValues, setFileSearchValues]
  );
  const closeFileSearch = useCallback(() => {
    setValues(CLEARED_AREA_SEARCH);
    setFileSearchOpen(false);
  }, [setValues]);
  useEffect(() => {
    if ((!areaSearch && !headMode && !search) || compact || context) return;
    const focusOnSlash = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) return;
      // the file search also opens with ⌘/Ctrl+K, from a field too
      const isModK = search !== undefined && isFileSearchOpenKey(event) && event.key !== '/';
      if (!isModK && (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey)) return;
      const target = event.target as HTMLElement | null;
      if (!isModK && target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      event.preventDefault();
      if (search) {
        setFileSearchOpen(true);
        fileSearchInputRef.current?.focus();
      }
      areaSearchInputRef.current?.focus();
    };
    document.addEventListener('keydown', focusOnSlash);
    return () => document.removeEventListener('keydown', focusOnSlash);
  }, [areaSearch, search, headMode, compact, context]);
  const clearFilters = useCallback(() => setValues(CLEARED_FILTERS), [setValues]);
  // the toolbar's one search field (head mode): Here searches the open area (`q`), Everywhere every area (`sq`)
  const [searchEverywhere, setSearchEverywhere] = useState(() => values.sq !== '');
  useEffect(() => {
    if (values.sq !== '') setSearchEverywhere(true);
  }, [values.sq]);
  const everywhere = areaSearch !== undefined && searchEverywhere;
  const changeSearchScope = useCallback(
    (scope: FileSearchScope) => {
      setSearchEverywhere(scope === 'everywhere');
      // the words go along to the other scope
      if (scope === 'everywhere') setValues({ q: '', sq: values.q });
      else setValues({ ...CLEARED_AREA_SEARCH, q: values.sq });
    },
    [setValues, values.q, values.sq]
  );

  // ─── Locations: the path bar, pasted paths, a URL path that is no folder ─────────────────────────────────────────
  const locationCapability = capabilities?.location;
  const missText = useCallback(
    (deepestFolderPath: string | null | undefined, missingSegment: string | null | undefined, message?: string | null) =>
      missingSegment
        ? t('“%name%” does not exist in %folder%.', { replacements: { name: missingSegment, folder: deepestFolderPath || '/' } })
        : (message ?? t('This location does not exist or you may not open it.')),
    [t]
  );
  /** Opens a resolved location: its area, its folder and (for a file) its details. */
  const openResolvedLocation = useCallback(
    (areaKeyOfLocation: FileAreaKey, folderPathOfLocation: string, fileId: FileItemId | null) => {
      if (String(areaKeyOfLocation) !== String(areaKey)) selectArea(areaKeyOfLocation);
      clearFilters();
      setValues({ folder: folderPathOfLocation === '/' ? '' : folderPathOfLocation, tab: '' });
      setLocationMiss(null);
      setEditingPath(false);
      if (fileId !== null) drawer.openEdit(fileId);
    },
    [areaKey, selectArea, clearFilters, setValues, drawer]
  );
  const goToLocation = useCallback(
    async (input: string): Promise<string | null> => {
      const parsed = parseLocationInput(input);
      if (parsed.kind === 'invalid') return parsed.reason === 'empty' ? t('Type a path.') : t('A path may not contain “..”.');
      // A folder of the open area: straight from the tree (a mount-prefixed path also without its first name).
      if (parsed.kind === 'path' && !(parsed.mount && locationCapability)) {
        for (const segments of parsed.mount ? [parsed.segments, parsed.segments.slice(1)] : [parsed.segments]) {
          const match = findFolderByPath(folders, segments);
          if (match.folderId !== undefined) {
            openResolvedLocation(areaKey, folderPathText(folders, match.folderId), null);
            return null;
          }
        }
      }
      if (locationCapability) {
        try {
          const result = await locationCapability.resolveLocation(areaKey, input);
          if (!result.found) return missText(result.deepestFolderPath, result.missingSegment, result.message);
          const folderOfLocation = result.fileId === null ? result.path : `/${pathSegments(result.path).slice(0, -1).join('/')}`;
          openResolvedLocation(result.areaKey, folderOfLocation, result.fileId);
          return null;
        } catch (error) {
          return normalizeDddError(error, t('The location could not be opened.')).message;
        }
      }
      if (parsed.kind === 'reference') return t('Links of the form drive/ID are not supported here.');
      const match = findFolderByPath(folders, parsed.segments);
      return missText(folderPathText(folders, match.deepestFolderId), match.missingSegment);
    },
    [t, locationCapability, folders, areaKey, openResolvedLocation, missText]
  );

  // A URL path (`?folder=/a/b/report.pdf`) that is no folder: a file's path opens its folder and details, else the miss.
  const checkedLocationRef = useRef<string | null>(null);
  useEffect(() => {
    if (requestedFolder === null || knownFolderId !== undefined || !foldersQuery.data) return;
    const checkKey = `${String(areaKey)}|${requestedFolder}`;
    if (checkedLocationRef.current === checkKey) return;
    checkedLocationRef.current = checkKey;
    void goToLocation(requestedFolder).then(failure => {
      if (failure !== null) setLocationMiss(failure);
    });
  }, [requestedFolder, knownFolderId, foldersQuery.data, areaKey, goToLocation]);

  // Ctrl/Cmd+L edits the path (not inside a dialog, not in the trash or a link tab).
  useEffect(() => {
    if (context) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'l') return;
      const active = document.activeElement;
      if (active instanceof Element && active.closest(FILE_MANAGER_OVERLAY_SELECTOR)) return;
      event.preventDefault();
      setEditingPath(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [context]);

  // ─── Copy path / link ──────────────────────────────────────────────────────────────────────────────────────────
  const linkKeys = useMemo(
    () => ({ area: renamedKeys.area ?? 'area', folder: renamedKeys.folder ?? 'folder', file: fileKey }),
    [renamedKeys, fileKey]
  );
  const linkTo = useCallback(
    (path: string, fileId: FileItemId | null) => (buildLink ? buildLink({ areaKey, path, fileId }) : defaultLocationLink(linkKeys, { areaKey, path, fileId })),
    [buildLink, areaKey, linkKeys]
  );
  const copyText = useCallback(
    async (text: string, success: string) => {
      if (text !== '' && (await clipboard.copy(text))) notify.success(success);
      else notify.error(t('The clipboard is not available here.'));
    },
    [clipboard, t]
  );
  const copyFolderPath = useCallback(
    (folder: FolderView) => void copyText(folderPathText(folders, folder.id), t('Path copied')),
    [copyText, folders, t]
  );
  const copyFolderLink = useCallback(
    (folder: FolderView) => void copyText(linkTo(folderPathText(folders, folder.id), null), t('Link copied')),
    [copyText, linkTo, folders, t]
  );

  // ─── Entries ───────────────────────────────────────────────────────────────────────────────────────────────────
  const childFolders = useMemo(
    () =>
      context || inTrash || filterActive
        ? []
        : // a type filter without "Folders" lists files only (as the backend's `families` does)
          typeFilters.length > 0 && !typeRequest.withFolders
          ? []
          : sortFoldersForList(
              folders.filter(folder => sameFileId(folder.parentId, currentFolderId)),
              sort
            ),
    [context, inTrash, filterActive, folders, currentFolderId, typeFilters.length, typeRequest.withFolders, sort]
  );
  const entries = useMemo<FileManagerEntry[]>(
    () => [...childFolders.map(folder => ({ kind: 'folder' as const, folder })), ...list.items.map(file => ({ kind: 'file' as const, file }))],
    [childFolders, list.items]
  );
  const folderNameOf = useCallback(
    (file: FileView) => (file.folderId === null ? null : (folders.find(folder => sameFileId(folder.id, file.folderId))?.name ?? file.folderName ?? null)),
    [folders]
  );

  // The files of subfolders the compact list has open: selected and acted on like those of the open folder.
  const [nestedFiles, setNestedFiles] = useState<ReadonlyMap<string, readonly FileView[]>>(new Map());
  const onNestedFilesChange = useCallback(
    (folderId: string, nested: readonly FileView[] | null) =>
      setNestedFiles(previous => {
        if (nested === null ? !previous.has(folderId) : previous.get(folderId) === nested) return previous;
        const next = new Map(previous);
        if (nested === null) next.delete(folderId);
        else next.set(folderId, nested);
        return next;
      }),
    []
  );
  const selectableEntries = useMemo<FileManagerEntry[]>(
    () =>
      compactList && nestedFiles.size > 0
        ? [...entries, ...[...nestedFiles.values()].flat().map(file => ({ kind: 'file' as const, file }))]
        : entries,
    [compactList, nestedFiles, entries]
  );

  // ─── Selection (files only) ────────────────────────────────────────────────────────────────────────────────────
  const [busy, setBusy] = useState(false);
  const selectionResetKey = `${String(areaKey)}|${values.folder}|${JSON.stringify(debounced)}`;
  // files by their id, folders as `folder:<id>` (a selection may hold both)
  const getKey = useCallback((entry: FileManagerEntry) => (entry.kind === 'file' ? String(entry.file.id) : compactFolderKey(entry.folder)), []);
  const selection = useRowSelection({
    items: selectableEntries,
    getKey,
    resetKey: selectionResetKey,
    disabled: busy,
    rowLabel: entry => t('Select %name%', { replacements: { name: entry.kind === 'file' ? entry.file.name : entry.folder.name } }),
    rangeSelection: true,
  });
  const selectedFiles = useMemo(() => selection.selectedItems.flatMap(entry => (entry.kind === 'file' ? [entry.file] : [])), [selection.selectedItems]);
  const selectedFolders = useMemo(() => selection.selectedItems.flatMap(entry => (entry.kind === 'folder' ? [entry.folder] : [])), [selection.selectedItems]);
  /** The keys in the order the list shows them (folders, then files): the order of Shift ranges and selection runs. */
  const orderedKeys = useMemo(() => entries.map(getKey), [entries, getKey]);
  /** A click on a row or tile as in the Finder (board DS-19): only it, ⌘ / Ctrl adds or removes, Shift a range. */
  const clickSelect = useCallback(
    (key: string, modifiers: { toggle: boolean; range: boolean }) => {
      const next = nextFileSelection(orderedKeys, { selected: selection.selectedKeys, anchor: selection.anchorKey }, { key, ...modifiers });
      const chosen = new Set(next.selected);
      for (const selectedKey of selection.selectedKeys) if (!chosen.has(selectedKey)) selection.setSelected(selectedKey, false);
      for (const chosenKey of next.selected) selection.setSelected(chosenKey, true);
      if (next.anchor !== selection.anchorKey) selection.setAnchorKey(next.anchor);
    },
    [orderedKeys, selection]
  );

  // ─── Dialogs ───────────────────────────────────────────────────────────────────────────────────────────────────
  const [moveRequest, setMoveRequest] = useState<{ files: readonly FileView[]; folders?: readonly FolderView[] } | { folder: FolderView } | null>(null);
  // "Copy to …" (board DS-18): files and folders, into a folder of this or another area
  const [copyRequest, setCopyRequest] = useState<{ files: readonly FileView[]; folders: readonly FolderView[] } | null>(null);
  const [crossAreaMove, setCrossAreaMove] = useState<MoveAcrossAreasRequest | null>(null);
  const [linkRequest, setLinkRequest] = useState<readonly FileView[] | null>(null);
  const [folderDialog, setFolderDialog] = useState<{ mode: 'create'; parentId: FileItemId | null } | { mode: 'rename'; folder: FolderView } | null>(null);
  // the compact manager has no details drawer: a file is renamed from its row
  const [fileToRename, setFileToRename] = useState<FileView | null>(null);

  const closeDrawerFor = useCallback(
    (targets: readonly FileView[]) => {
      if (drawer.editId && targets.some(file => String(file.id) === drawer.editId)) drawer.close();
    },
    [drawer]
  );

  /** The names of the entries a bulk answer left out: the adapter's name, else the entry of the selection with that id. */
  const skippedLinesOf = useCallback(
    (skipped: readonly FileSkippedEntry[], files: readonly FileView[], folders: readonly FolderView[], withReason: boolean): string =>
      skipped
        .map(entry => {
          const known =
            entry.id === null || entry.id === undefined
              ? undefined
              : (files.find(file => sameFileId(file.id, entry.id ?? null))?.name ?? folders.find(folder => sameFileId(folder.id, entry.id ?? null))?.name);
          const name = entry.name ?? known ?? t('an entry', { context: 'file-skipped' });
          return withReason && entry.reason ? `${name} (${entry.reason})` : name;
        })
        .join(', '),
    [t]
  );
  /** After a move or a trash with skipped entries: one notice naming them with the reason. */
  const notifySkipped = useCallback(
    (result: FileEntriesResult | void, files: readonly FileView[], folders: readonly FolderView[]) => {
      if (result?.notice) notify.info(result.notice);
      const skipped = result?.skipped ?? [];
      if (skipped.length === 0) return;
      notify.info(
        t('{count, plural, one {# entry was skipped: %names%} other {# entries were skipped: %names%}}', {
          count: skipped.length,
          replacements: { names: skippedLinesOf(skipped, files, folders, true) },
        })
      );
    },
    [skippedLinesOf, t]
  );

  /**
   * Runs one write and says how it went. With `entries` the adapter may answer a `FileEntriesResult`: the success names
   * what was done (`success` as a function of that count; nothing when all were skipped) and the skipped ones are named.
   */
  const run = useCallback(
    async (
      work: () => Promise<unknown>,
      success: string | ((doneCount: number) => string),
      failure: string,
      entries?: { files: readonly FileView[]; folders: readonly FolderView[] }
    ): Promise<boolean> => {
      setBusy(true);
      try {
        const answer = await work();
        const result = entries && isFileEntriesResult(answer) ? answer : undefined;
        const asked = (entries?.files.length ?? 0) + (entries?.folders.length ?? 0);
        const doneCount = result ? (result.doneCount ?? Math.max(0, asked - (result.skipped?.length ?? 0))) : asked;
        if (!result || doneCount > 0) notify.success(typeof success === 'function' ? success(doneCount) : success);
        if (result && entries) notifySkipped(result, entries.files, entries.folders);
        return true;
      } catch (error) {
        notify.error(normalizeDddError(error, failure).message);
        return false;
      } finally {
        setBusy(false);
      }
    },
    [notifySkipped]
  );

  /** Downloads the adapter makes wait (`FileDownloadOptions.onWaiting`): the drawer's Download is off with a spinner. */
  const [waitingDownloadIds, setWaitingDownloadIds] = useState<ReadonlySet<string>>(() => new Set());
  const download = useCallback(
    async (targets: readonly FileView[]) => {
      // One download after the other.
      for (const file of targets.filter(candidate => isFileReleased(candidate.scanStatus))) {
        const markWaiting = (waiting: boolean) => setWaitingDownloadIds(current => fileDownloadWaitingIdsWith(current, file.id, waiting));
        try {
          const result = await actions.getDownload(file.id, {
            disposition: 'attachment',
            onWaiting: () => {
              markWaiting(true);
              return () => markWaiting(false);
            },
          });
          startFileDownload(result.url, result.fileName || file.name);
        } catch (error) {
          notify.error(normalizeDddError(error, t('%name% could not be downloaded', { replacements: { name: file.name } })).message);
        } finally {
          markWaiting(false);
        }
      }
    },
    [actions, t]
  );

  const [preparingArchive, setPreparingArchive] = useState(false);
  /**
   * "Download" of a selection: one ZIP of the files and folders (`actions.downloadEntries`) when it holds a folder or more
   * than one entry, else the file itself. Without the action the files go one by one, folders not at all.
   */
  const downloadEntries = useCallback(
    async (files: readonly FileView[], folders: readonly FolderView[]) => {
      const archive = actions.downloadEntries;
      if (!archive || (folders.length === 0 && files.length <= 1)) {
        await download(files);
        return;
      }
      const toastId = notify.loading(t('Preparing the ZIP…'));
      setPreparingArchive(true);
      try {
        const result = await archive({ fileIds: files.map(file => file.id), folderIds: folders.map(folder => folder.id) });
        notify.dismiss(toastId);
        startFileDownload(result.downloadUrl, result.fileName);
        if (result.skipped.length > 0) {
          notify.info(
            t('{count, plural, one {# entry was left out of the ZIP: %names%} other {# entries were left out of the ZIP: %names%}}', {
              count: result.skipped.length,
              replacements: { names: skippedLinesOf(result.skipped, files, folders, false) },
            })
          );
        }
      } catch (error) {
        notify.error(normalizeDddError(error, t('The ZIP could not be prepared')).message, { id: toastId });
      } finally {
        setPreparingArchive(false);
      }
    },
    [actions, download, skippedLinesOf, t]
  );
  /** Whether "Download" of these entries makes one ZIP (the label "Download as ZIP"). */
  const downloadsAsZip = (files: readonly FileView[], folders: readonly FolderView[]) =>
    Boolean(actions.downloadEntries) && (folders.length > 0 || files.length > 1);

  const trashFiles = useCallback(
    async (targets: readonly FileView[]) => {
      if (!editable || targets.length === 0) return;
      const confirmed = await confirm(
        features.trash
          ? {
              title:
                targets.length === 1
                  ? t('Move “%name%” to the trash?', { replacements: { name: targets[0]?.name ?? '' } })
                  : t('{count, plural, one {Move # file to the trash?} other {Move # files to the trash?}}', { count: targets.length }),
              description:
                retentionDays !== null
                  ? t('Deleted files stay in the trash for %days% days and can be restored until then.', { replacements: { days: retentionDays } })
                  : t('Deleted files stay in the trash and can be restored from there.'),
              confirmLabel: t('Move to the trash'),
              confirmVariant: 'destructive',
            }
          : {
              title:
                targets.length === 1
                  ? t('Delete “%name%”?', { replacements: { name: targets[0]?.name ?? '' } })
                  : t('{count, plural, one {Delete # file?} other {Delete # files?}}', { count: targets.length }),
              description: t('This cannot be undone.'),
              confirmLabel: t('Delete', { context: 'action' }),
              confirmVariant: 'destructive',
            }
      );
      if (!confirmed) return;
      const ok = await run(
        () => actions.trashFiles(targets.map(file => file.id)),
        count =>
          features.trash
            ? t('{count, plural, one {# file moved to the trash} other {# files moved to the trash}}', { count })
            : t('{count, plural, one {# file deleted} other {# files deleted}}', { count }),
        t('Delete failed'),
        { files: targets, folders: [] }
      );
      if (ok) {
        selection.clear();
        closeDrawerFor(targets);
      }
    },
    [editable, confirm, features.trash, retentionDays, run, actions, selection, closeDrawerFor, t]
  );

  /** A selection of files and folders to the trash (folders with their contents); files alone go through `trashFiles`. */
  const trashEntries = useCallback(
    async (files: readonly FileView[], folders: readonly FolderView[]) => {
      if (folders.length === 0) return trashFiles(files);
      if (!editable) return;
      const count = files.length + folders.length;
      const confirmed = await confirm({
        title: features.trash
          ? t('{count, plural, one {Move # entry to the trash?} other {Move # entries to the trash?}}', { count })
          : t('{count, plural, one {Delete # entry?} other {Delete # entries?}}', { count }),
        description: features.trash
          ? t('Folders go to the trash with everything in them. They can be restored from there.')
          : t('Folders are deleted with everything in them. This cannot be undone.'),
        confirmLabel: features.trash ? t('Move to the trash') : t('Delete', { context: 'action' }),
        confirmVariant: 'destructive',
      });
      if (!confirmed) return;
      const fileIds = files.map(file => file.id);
      const folderIds = folders.map(folder => folder.id);
      setBusy(true);
      try {
        let result: FileEntriesResult | void = undefined;
        if (actions.trashEntries) result = await actions.trashEntries({ fileIds, folderIds });
        else {
          if (fileIds.length > 0) await actions.trashFiles(fileIds);
          for (const folderId of folderIds) await actions.deleteFolder(folderId);
        }
        // the answer's count when the adapter gives one (skipped entries are not done)
        const done = result?.doneCount ?? count - (result?.skipped?.length ?? 0);
        if (done > 0) {
          notify.success(
            features.trash
              ? t('{count, plural, one {# entry moved to the trash} other {# entries moved to the trash}}', { count: done })
              : t('{count, plural, one {# entry deleted} other {# entries deleted}}', { count: done })
          );
        }
        notifySkipped(result, files, folders);
        selection.clear();
        closeDrawerFor(files);
      } catch (error) {
        notify.error(normalizeDddError(error, t('Delete failed')).message);
      } finally {
        setBusy(false);
      }
    },
    [trashFiles, editable, confirm, features.trash, actions, selection, closeDrawerFor, notifySkipped, t]
  );

  const restoreFiles = useCallback(
    async (targets: readonly FileView[]) => {
      const restore = actions.restoreFiles;
      if (!canWrite || !writesAllowed || targets.length === 0 || !restore) return;
      const ok = await run(
        () => restore(targets.map(file => file.id)),
        count => t('{count, plural, one {# file restored} other {# files restored}}', { count }),
        t('Restore failed'),
        { files: targets, folders: [] }
      );
      if (ok) {
        selection.clear();
        closeDrawerFor(targets);
      }
    },
    [canWrite, writesAllowed, run, actions, selection, closeDrawerFor, t]
  );

  const purgeFiles = useCallback(
    async (targets: readonly FileView[]) => {
      const purge = actions.purgeFiles;
      if (!canWrite || !writesAllowed || targets.length === 0 || !purge) return;
      const confirmed = await confirm({
        title:
          targets.length === 1
            ? t('Delete “%name%” permanently?', { replacements: { name: targets[0]?.name ?? '' } })
            : t('{count, plural, one {Delete # file permanently?} other {Delete # files permanently?}}', { count: targets.length }),
        description: t('The files are removed right away and cannot be restored.'),
        confirmLabel: t('Delete permanently'),
        confirmVariant: 'destructive',
      });
      if (!confirmed) return;
      const ok = await run(
        () => purge(targets.map(file => file.id)),
        count => t('{count, plural, one {# file deleted permanently} other {# files deleted permanently}}', { count }),
        t('Delete failed'),
        { files: targets, folders: [] }
      );
      if (ok) {
        selection.clear();
        closeDrawerFor(targets);
      }
    },
    [canWrite, writesAllowed, confirm, run, actions, selection, closeDrawerFor, t]
  );

  const emptyTrash = async () => {
    const empty = actions.emptyTrash;
    if (!canWrite || !writesAllowed || !empty) return;
    const phrase = t('EMPTY', { context: 'confirm-phrase' });
    const confirmed = await confirm({
      title: t('Empty the trash of %root%?', { replacements: { root: rootLabel } }),
      description: t('Every file in this trash is removed for good — also files others deleted. This cannot be undone.'),
      requirePhrase: phrase,
      confirmLabel: t('Empty the trash'),
      confirmVariant: 'destructive',
    });
    if (!confirmed) return;
    // the trash's entries are not all listed: skipped ones are named by the adapter's name or as "an entry"
    const ok = await run(() => empty(areaKey), t('Trash emptied'), t('The trash could not be emptied'), { files: [], folders: [] });
    if (ok) selection.clear();
  };

  const handlers = useMemo<FileItemHandlers>(
    () => ({
      onDownload: file => void download([file]),
      onMove: file => setMoveRequest({ files: [file] }),
      onTrash: file => void trashFiles([file]),
      onRename: compact ? file => setFileToRename(file) : undefined,
      onLink: features.editLinks ? file => setLinkRequest([file]) : undefined,
      onRestore: features.restore ? file => void restoreFiles([file]) : undefined,
      onPurge: features.purge ? file => void purgeFiles([file]) : undefined,
      onCopyPath: file => void copyText(filePathText(folders, file), t('Path copied')),
      onCopyLink: file => void copyText(linkTo(folderPathText(folders, file.folderId), file.id), t('Link copied')),
      exportTargets: features.exports ? capabilities?.exports?.targets : undefined,
      onExport: features.exports ? (file, targetKey) => setExportRequest({ targetKey, files: [file], skipped: [] }) : undefined,
    }),
    [download, trashFiles, restoreFiles, purgeFiles, features, copyText, linkTo, folders, t, compact, capabilities?.exports?.targets]
  );

  // ─── Folders ───────────────────────────────────────────────────────────────────────────────────────────────────
  // one folder delete at a time (a second click while counting or confirming is ignored); no confirm after an unmount
  const folderDeleteRunningRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const deleteFolder = useCallback(
    (folder: FolderView) =>
      runFolderDeleteExclusively(folderDeleteRunningRef, async () => {
        if (!editable) return;
        const subtree = folderSubtreeIds(folders, folder.id);
        // the numbers come from the adapter when it counts, else from the tree; an unknown count names no number
        const countFolderContents = actions.countFolderContents;
        let content = folderDeleteContentFromTree(folders, folder.id);
        if (countFolderContents && features.trash) {
          setBusy(true);
          try {
            content = await resolveFolderDeleteContent(content, () => countFolderContents(folder.id));
          } finally {
            if (mountedRef.current) setBusy(false);
          }
        }
        if (!mountedRef.current) return;
        const contentLine = folderDeleteDescription(content, features.trash, t);
        const confirmed = await confirm({
          title: t('Delete the folder “%name%”?', { replacements: { name: folder.name } }),
          description: contentLine,
          confirmLabel: t('Delete folder'),
          confirmVariant: 'destructive',
        });
        if (!confirmed) return;
        setBusy(true);
        try {
          const result = await actions.deleteFolder(folder.id);
          notify.success(
            result.trashedFiles > 0 && features.trash
              ? t('{count, plural, one {Folder deleted — # file moved to the trash} other {Folder deleted — # files moved to the trash}}', {
                  count: result.trashedFiles,
                })
              : t('Folder deleted')
          );
          if (currentFolderId !== null && subtree.has(String(currentFolderId))) navigate({ kind: 'folder', folderId: folder.parentId });
        } catch (error) {
          notify.error(normalizeDddError(error, t('The folder could not be deleted')).message);
        } finally {
          setBusy(false);
        }
      }),
    [editable, folders, features.trash, confirm, actions, currentFolderId, navigate, t]
  );

  const folderActions = useMemo<FolderTreeActions | undefined>(
    () =>
      canWriteHere
        ? {
            onCreate: parentId => setFolderDialog({ mode: 'create', parentId }),
            onRename: folder => setFolderDialog({ mode: 'rename', folder }),
            onMove: folder => setMoveRequest({ folder }),
            onDelete: folder => void deleteFolder(folder),
            onCopyPath: copyFolderPath,
            onCopyLink: copyFolderLink,
          }
        : { onCopyPath: copyFolderPath, onCopyLink: copyFolderLink },
    [canWriteHere, deleteFolder, copyFolderPath, copyFolderLink]
  );

  // ─── Context menus: files (the selection), folders, areas, the list's empty space ──────────────────────────────────
  const [menu, setMenu] = useState<{ anchor: FileMenuAnchor; target: FileMenuTarget } | null>(null);
  const openMenu = useCallback((anchor: FileMenuAnchor, target: FileMenuTarget) => setMenu({ anchor, target }), []);
  const fileByKey = useMemo(() => {
    const map = new Map<string, FileView>();
    for (const entry of selectableEntries) if (entry.kind === 'file') map.set(String(entry.file.id), entry.file);
    return map;
  }, [selectableEntries]);
  /** A file of the selection acts with the selection; any other file alone. */
  const menuFilesOf = (file: FileView): readonly FileView[] =>
    selection.count > 1 && selection.isSelected(String(file.id)) ? selectedFiles : [file];
  /** A selected entry of a selection with folders opens the selection's menu (what fits every entry). */
  const selectionMenuOf = (key: string): FileMenuTarget | null =>
    selection.count > 1 && selectedFolders.length > 0 && selection.isSelected(key) ? { kind: 'entries', files: selectedFiles, folders: selectedFolders } : null;
  const fileMenuTargetOf = (file: FileView): FileMenuTarget => selectionMenuOf(String(file.id)) ?? { kind: 'files', files: menuFilesOf(file) };
  const folderMenuTargetOf = (folder: FolderView): FileMenuTarget => selectionMenuOf(compactFolderKey(folder)) ?? { kind: 'folder', folder };
  const menuTargetOfEntry = (entry: FileManagerEntry): FileMenuTarget =>
    entry.kind === 'folder' ? folderMenuTargetOf(entry.folder) : fileMenuTargetOf(entry.file);
  const openEntryMenu = (entry: FileManagerEntry, button: HTMLElement) => openMenu(keyboardMenuAnchorOf(button), menuTargetOfEntry(entry));
  const resolveMenuTarget = (element: HTMLElement): { target: FileMenuTarget; element: HTMLElement } | null => {
    const areaElement = element.closest<HTMLElement>('[data-file-area-key]');
    if (areaElement) {
      const menuArea = areas.find(candidate => String(candidate.key) === areaElement.dataset.fileAreaKey);
      return menuArea ? { target: { kind: 'area', area: menuArea }, element: areaElement } : null;
    }
    const treeFolder = element.closest<HTMLElement>('[data-file-folder-id]');
    if (treeFolder) {
      const folder = folders.find(candidate => String(candidate.id) === treeFolder.dataset.fileFolderId);
      return folder ? { target: { kind: 'folder', folder }, element: treeFolder } : null;
    }
    const row = element.closest<HTMLElement>('[data-row-key]');
    if (row) {
      const rowKey = row.dataset.rowKey ?? '';
      // a right click on an entry outside the selection selects only it (board DS-19)
      const selectionKey = rowKey.startsWith('file-') ? rowKey.slice('file-'.length) : rowKey.startsWith('folder-') ? `folder:${rowKey.slice('folder-'.length)}` : null;
      if (selectionKey !== null && !inTrash && !selection.isSelected(selectionKey)) clickSelect(selectionKey, { toggle: false, range: false });
      if (rowKey.startsWith('file-')) {
        const file = fileByKey.get(rowKey.slice('file-'.length));
        return file ? { target: fileMenuTargetOf(file), element: row } : null;
      }
      if (rowKey.startsWith('folder-')) {
        const folder = folders.find(candidate => String(candidate.id) === rowKey.slice('folder-'.length));
        return folder ? { target: folderMenuTargetOf(folder), element: row } : null;
      }
      return null;
    }
    const region = element.closest<HTMLElement>('[data-file-list-region]');
    return region && !inTrash && !context && area ? { target: { kind: 'background' }, element: region } : null;
  };
  const menuHandlers = contextMenuHandlersOf(resolveMenuTarget, openMenu);
  const closeMenu = useCallback(() => setMenu(null), []);
  // The list's keys (board DS-18 / DS-19): ⌘ / Ctrl+A all, Esc none (the compact list has both itself), Enter opens,
  // F2 renames, ⌥⌘C copies the path of one entry, ⌘⌫ (Del) moves the selection to the trash. Not while typing or in a
  // dialog or menu.
  const listKeysRef = useRef<(event: KeyboardEvent) => void>(() => undefined);
  listKeysRef.current = (event: KeyboardEvent) => {
    // A key sent to the document itself (no element target) counts like one on the body.
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(`input, textarea, select, [contenteditable="true"], ${FILE_MANAGER_OVERLAY_SELECTOR}`)) return;
    if (document.querySelector(FILE_MANAGER_OVERLAY_SELECTOR)) return;
    const inList = target === null || target === document.body || Boolean(target.closest('[data-file-list-region]'));
    if (!inList || inTrash || !area) return;
    const apple = isApplePlatform();
    const singleFile = selectedFiles.length === 1 && selectedFolders.length === 0 ? selectedFiles[0] : undefined;
    const singleFolder = selectedFolders.length === 1 && selectedFiles.length === 0 ? selectedFolders[0] : undefined;
    if (!compactList && isFileShortcut('selectAll', event, apple)) {
      event.preventDefault();
      selection.setAllLoadedSelected(true);
    } else if (!compactList && event.key === 'Escape' && selection.count > 0) {
      selection.clear();
    } else if (!compactList && isFileShortcut('open', event, apple) && (singleFile || singleFolder) && target === document.body) {
      event.preventDefault();
      if (singleFile) drawer.openEdit(singleFile.id);
      else if (singleFolder) navigate({ kind: 'folder', folderId: singleFolder.id });
    } else if (isFileShortcut('rename', event, apple) && canWriteHere && writesAllowed && (singleFile || singleFolder)) {
      event.preventDefault();
      if (singleFile && !singleFile.detailsReadOnly) setFileToRename(singleFile);
      else if (singleFolder) folderActions?.onRename?.(singleFolder);
    } else if (isFileShortcut('details', event, apple) && singleFile) {
      event.preventDefault();
      drawer.openEdit(singleFile.id);
    } else if (isFileShortcut('copyPath', event, apple) && (singleFile || singleFolder)) {
      event.preventDefault();
      if (singleFile) handlers.onCopyPath?.(singleFile);
      else if (singleFolder) copyFolderPath(singleFolder);
    } else if (isFileShortcut('trash', event, apple) && selection.count > 0 && canWriteHere) {
      event.preventDefault();
      void trashEntries(selectedFiles, selectedFolders);
    }
  };
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => listKeysRef.current(event);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
  /** "Download as PDF": the PDF the server renders of a document (it may still be in the making). */
  const downloadPdf = async (file: FileView) => {
    try {
      const result = await actions.getDownload(file.id, { disposition: 'attachment', variant: 'PDF_RENDITION' });
      if (result.state === 'pending') notify.info(t('The PDF is being made. Try again in a moment.'));
      else if (result.state === 'failed') notify.error(result.message || t('No PDF could be made of %name%', { replacements: { name: file.name } }));
      else startFileDownload(result.url, result.fileName || file.name.replace(/\.[^.]+$/, '.pdf'));
    } catch (error) {
      notify.error(normalizeDddError(error, t('%name% could not be downloaded', { replacements: { name: file.name } })).message);
    }
  };
  /** The paths of entries, one per line (the menu of a selection). */
  const copyEntryPaths = (files: readonly FileView[], entryFolders: readonly FolderView[]) =>
    void copyText(
      [...entryFolders.map(folder => folderPathText(folders, folder.id)), ...files.map(file => filePathText(folders, file))].join('\n'),
      t('Paths copied')
    );
  const menuActions: FileMenuActions = {
    onOpen: file => drawer.openEdit(file.id),
    onDownload: targets => void downloadEntries(targets, []),
    downloadsAsZip: Boolean(actions.downloadEntries),
    onDownloadPdf: file => void downloadPdf(file),
    onRename: canWriteHere ? file => setFileToRename(file) : undefined,
    onMove: targets => setMoveRequest({ files: targets }),
    onCopyTo: actions.copyEntries && !inTrash ? targets => setCopyRequest({ files: targets, folders: [] }) : undefined,
    onDetails: file => drawer.openEdit(file.id),
    onLink: features.editLinks ? targets => setLinkRequest(targets) : undefined,
    exportTargets: features.exports ? capabilities?.exports?.targets : undefined,
    onExport: features.exports ? (targets, target) => requestExport(target, targets) : undefined,
    onCopyPath: handlers.onCopyPath,
    onCopyLink: handlers.onCopyLink,
    onTrash: targets => void trashFiles(targets),
    onRestore: features.restore ? targets => void restoreFiles(targets) : undefined,
    onPurge: features.purge ? targets => void purgeFiles(targets) : undefined,
  };
  const areaLinkOf = (menuArea: FileAreaRefView) =>
    buildLink ? buildLink({ areaKey: menuArea.key, path: '/', fileId: null }) : defaultLocationLink(linkKeys, { areaKey: menuArea.key, path: '', fileId: null });
  const menuLabel = (target: FileMenuTarget): string =>
    target.kind === 'entries'
      ? t('{count, plural, one {Actions for # entry} other {Actions for # entries}}', { count: target.files.length + target.folders.length })
      : target.kind === 'files'
      ? target.files.length === 1
        ? t('Actions for %name%', { replacements: { name: target.files[0]?.name ?? '' } })
        : t('{count, plural, one {Actions for # file} other {Actions for # files}}', { count: target.files.length })
      : target.kind === 'folder'
        ? t('Actions for the folder %name%', { replacements: { name: target.folder.name } })
        : target.kind === 'area'
          ? t('Actions for %name%', { replacements: { name: target.area.name } })
          : t('Actions for %name%', { replacements: { name: currentFolderName } });
  const renderMenuItems = (target: FileMenuTarget): ReactNode => {
    if (target.kind === 'entries') {
      return (
        <EntriesMenuItems
          files={target.files}
          folders={target.folders}
          onDownload={(files, entryFolders) => void downloadEntries(files, entryFolders)}
          downloadsAsZip={downloadsAsZip(target.files, target.folders)}
          onCopyPaths={() => copyEntryPaths(target.files, target.folders)}
          onMove={canWriteHere && !inTrash ? () => setMoveRequest({ files: target.files, folders: target.folders }) : undefined}
          onCopyTo={canWriteHere && !inTrash && actions.copyEntries ? () => setCopyRequest({ files: target.files, folders: target.folders }) : undefined}
          onDelete={canWriteHere && !inTrash ? () => void trashEntries(target.files, target.folders) : undefined}
          hasTrash={features.trash}
          writesAllowed={writesAllowed}
        />
      );
    }
    if (target.kind === 'files') {
      return (
        <FileMenuItems files={target.files} actions={menuActions} inTrash={inTrash} canWrite={canWriteHere} writesAllowed={writesAllowed} hasTrash={features.trash} />
      );
    }
    if (target.kind === 'folder') {
      const { folder } = target;
      return (
        <FolderMenuItems
          folder={folder}
          onOpen={() => navigate({ kind: 'folder', folderId: folder.id })}
          onCreate={folderActions?.onCreate ? (folderDepth(folders, folder.id) >= maxFolderDepth ? null : () => folderActions.onCreate?.(folder.id)) : undefined}
          onUpload={canWriteHere && !inTrash ? (canUploadHere ? () => pickUploadInto(folder) : null) : undefined}
          onRename={folderActions?.onRename ? () => folderActions.onRename?.(folder) : undefined}
          onMove={folderActions?.onMove ? () => folderActions.onMove?.(folder) : undefined}
          onDownload={actions.downloadEntries ? () => void downloadEntries([], [folder]) : undefined}
          onCopyPath={() => copyFolderPath(folder)}
          onCopyLink={() => copyFolderLink(folder)}
          onDelete={folderActions?.onDelete ? () => folderActions.onDelete?.(folder) : undefined}
          writesAllowed={writesAllowed}
          hasTrash={features.trash}
        />
      );
    }
    if (target.kind === 'area') {
      const menuArea = target.area;
      const isOpenArea = String(menuArea.key) === String(areaKey);
      return (
        <AreaMenuItems
          onOpen={() => (isOpenArea ? navigate({ kind: 'folder', folderId: null }) : selectArea(menuArea.key))}
          onCopyLink={() => void copyText(areaLinkOf(menuArea), t('Link copied'))}
          onSettings={
            renderAreaSettings && !features.partner
              ? () => {
                  if (!isOpenArea) selectArea(menuArea.key);
                  setSettingsOpen(true);
                }
              : undefined
          }
          hostActions={areaMenuActions?.(menuArea)}
        />
      );
    }
    return (
      <BackgroundMenuItems
        onCreateFolder={
          canWriteHere && folderActions?.onCreate && !filterActive
            ? folderDepth(folders, currentFolderId) >= maxFolderDepth
              ? null
              : () => folderActions.onCreate?.(currentFolderId)
            : undefined
        }
        onUpload={canWriteHere ? (canUploadHere ? () => uploadInputRef.current?.click() : null) : undefined}
        onCopyPath={() => void copyText(folderPathText(folders, currentFolderId), t('Path copied'))}
        writesAllowed={writesAllowed}
      />
    );
  };
  const changeCompactSelection = (change: FileCompactSelectionChange) => {
    if (change.mode === 'clear') {
      selection.clear();
      return;
    }
    if (change.mode === 'toggle') {
      selection.setSelected(change.key, !selection.isSelected(change.key));
      selection.setAnchorKey(change.key);
      return;
    }
    selection.clear();
    if ('keys' in change) {
      for (const key of change.keys) selection.setSelected(key, true);
      return;
    }
    selection.setSelected(change.key, true);
    selection.setAnchorKey(change.key);
  };

  // ─── Moves by drag and drop ────────────────────────────────────────────────────────────────────────────────────
  const { previewMove, moveItems } = actions;
  const dragEnabled = editable && !inTrash && !context && area !== undefined;
  /** A dragged file carries the selection it belongs to; any other file goes alone. */
  const dragItemFor = useCallback(
    (file: FileView): FileDragItem =>
      selectedFiles.length > 1 && selectedFiles.some(selected => sameFileId(selected.id, file.id))
        ? { kind: 'files', files: selectedFiles }
        : { kind: 'files', files: [file] },
    [selectedFiles]
  );
  const dropTargetOf = useCallback(
    (folderId: FileItemId | null, label: string): FileDropTarget | null => (dragEnabled ? { areaKey, folderId, label } : null),
    [dragEnabled, areaKey]
  );

  const canDrop = useCallback(
    (item: FileDragItem, target: FileDropTarget): boolean => {
      if (!dragEnabled) return false;
      if (String(target.areaKey) !== String(areaKey)) return features.moveAcrossAreas;
      if (item.kind === 'files') return item.files.some(file => !sameFileId(file.folderId, target.folderId));
      if (sameFileId(target.folderId, item.folder.parentId)) return false;
      if (target.folderId !== null && folderSubtreeIds(folders, item.folder.id).has(String(target.folderId))) return false;
      return folderDepth(folders, target.folderId) + folderSubtreeHeight(folders, item.folder.id) <= maxFolderDepth;
    },
    [dragEnabled, areaKey, features.moveAcrossAreas, folders, maxFolderDepth]
  );

  const onDrop = useCallback(
    (item: FileDragItem, target: FileDropTarget) => {
      if (String(target.areaKey) !== String(areaKey)) {
        setCrossAreaMove({
          itemLabel: dragItemLabel(item, t),
          input: {
            fileIds: item.kind === 'files' ? item.files.map(file => file.id) : [],
            folderIds: item.kind === 'folder' ? [item.folder.id] : [],
            targetAreaKey: target.areaKey,
            folderId: target.folderId,
          },
        });
        return;
      }
      if (item.kind === 'folder') {
        void run(
          () => actions.patchFolder(item.folder.id, { parentFolderId: target.folderId }),
          t('Folder “%name%” moved to %target%', { replacements: { name: item.folder.name, target: target.label } }),
          t('The folder could not be moved')
        );
        return;
      }
      const moving = item.files.filter(file => !sameFileId(file.folderId, target.folderId));
      void run(
        () =>
          actions.moveFiles(
            moving.map(file => file.id),
            target.folderId
          ),
        count =>
          moving.length === 1 && count === 1
            ? t('“%name%” moved to %target%', { replacements: { name: moving[0]?.name ?? '', target: target.label } })
            : t('{count, plural, one {# file moved to %target%} other {# files moved to %target%}}', {
                count,
                replacements: { target: target.label },
              }),
        t('The files could not be moved'),
        { files: moving, folders: [] }
      ).then(ok => ok && selection.clear());
    },
    [areaKey, run, actions, selection, t]
  );

  // ─── Upload ────────────────────────────────────────────────────────────────────────────────────────────────────
  // a taken name asks before any byte is sent (the adapter's `checkUploadNames`): one question per batch, in a dialog
  const [conflictQuestion, setConflictQuestion] = useState<{
    conflicts: readonly UploadConflict[];
    answer: (decisions: UploadConflictDecisions) => void;
  } | null>(null);
  const askUploadConflicts = useCallback(
    (conflicts: readonly UploadConflict[]) =>
      new Promise<UploadConflictDecisions>(resolve => setConflictQuestion({ conflicts, answer: resolve })),
    []
  );
  const uploads = useFileUploadQueue({
    upload: actions.upload,
    checkNames: actions.checkUploadNames,
    askConflicts: actions.checkUploadNames ? askUploadConflicts : undefined,
    area: areaData,
    onUploaded: file =>
      notify.success(
        features.malwareScan
          ? t('%name% uploaded — it is being checked', { replacements: { name: file.name } })
          : t('%name% uploaded', { replacements: { name: file.name } }),
        { id: `upload-${String(file.id)}` }
      ),
  });
  // the tray's done lines follow the scan state of the uploaded files' rows (the list's data, polled by the adapter)
  const uploadedFileViews = useUploadedFileViews(uploads.items, files.items);
  const currentUploadedFileOf = useCallback((fileId: FileItemId) => uploadedFileViews.get(String(fileId)), [uploadedFileViews]);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const uploadTarget = useMemo(
    () => ({
      areaKey,
      folderId: context ? null : currentFolderId,
      label: context ? context.label : currentFolderName,
      links: context ? [context.linkTarget] : [],
    }),
    [areaKey, context, currentFolderId, currentFolderName]
  );
  const canUploadHere = editable && !inTrash && area !== undefined;
  const addFiles = (picked: readonly File[]) => {
    if (!canUploadHere || picked.length === 0) return;
    uploads.add(picked, uploadTarget);
  };
  // "Upload files here" of a folder's menu: the next pick goes into that folder, not the open one
  const uploadIntoRef = useRef<FolderView | null>(null);
  const pickUploadInto = (folder: FolderView) => {
    uploadIntoRef.current = folder;
    uploadInputRef.current?.click();
  };
  // a closed picker (cancel) leaves the next upload in the open folder
  useEffect(() => {
    const input = uploadInputRef.current;
    if (!input) return undefined;
    const forget = () => {
      uploadIntoRef.current = null;
    };
    input.addEventListener('cancel', forget);
    return () => input.removeEventListener('cancel', forget);
  });
  const addPickedFiles = (picked: readonly File[]) => {
    const into = uploadIntoRef.current;
    uploadIntoRef.current = null;
    if (into === null) {
      addFiles(picked);
      return;
    }
    if (!canUploadHere || picked.length === 0) return;
    uploads.add(picked, { areaKey, folderId: into.id, label: into.name, links: [] });
  };

  // ─── Folders and pasted files: one intake (`fileIntake.ts`) for a drop, a paste and "Upload folder" ───────────────
  // A handed-over folder becomes the same folder here (an existing folder of that name in the same place takes the
  // files), with all its subfolders; then each folder's files go into the upload queue. Loose files go where a plain
  // upload goes. A folder needs folders here: not in a link tab, not while a filter shows a flat list.
  const canCreateFoldersHere = !context && folderActions?.onCreate !== undefined && !filterActive;
  const canUploadFolders = canUploadHere && canCreateFoldersHere;
  const uploadFolderInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (uploadFolderInputRef.current) uploadFolderInputRef.current.webkitdirectory = true;
  });
  // the upload actions of every layout (page actions, area head, empty folder) from one list (`fileUploadActions.ts`)
  const uploadActions = fileUploadActionsOf({
    canUploadHere,
    canCreateFoldersHere,
    atMaxFolderDepth: folderDepth(folders, currentFolderId) >= maxFolderDepth,
  });
  /** One upload action as a button: `page` = the page actions, `head` = the area head and its empty folder. */
  const renderUploadAction = (action: FileUploadAction, look: 'page' | 'head') =>
    action.key === 'uploadFolder' ? (
      <Button
        key={action.key}
        type="button"
        variant={look === 'head' ? 'secondary' : 'outline'}
        onClick={() => uploadFolderInputRef.current?.click()}
        disabled={action.disabled}
      >
        <FolderUp />
        {t('Upload folder')}
      </Button>
    ) : (
      <Button
        key={action.key}
        type="button"
        variant={look === 'head' ? 'cta' : undefined}
        onClick={() => uploadInputRef.current?.click()}
        disabled={action.disabled}
      >
        <Upload />
        {t('Upload files')}
      </Button>
    );
  const addIntake = async (intake: FileIntake, target: typeof uploadTarget) => {
    for (const name of intake.unreadableNames) {
      notify.error(t('“%name%” could not be read. A folder cannot be pasted: drag it in or use “Upload folder”.', { replacements: { name } }));
    }
    if (intake.truncated) notify.info(t('Only the first %count% files are uploaded.', { replacements: { count: String(intake.files.length) } }));
    if (!canUploadHere) return;
    const filesByFolder = intakeFilesByFolder(intake.files);
    const looseFiles = filesByFolder.get('') ?? [];
    const folderPaths = intakeFolderPaths(intake.files);
    // the folders are refused before anything is queued: one message says what goes up and what does not
    const tooDeep = folderPaths.length > 0 && folderDepth(folders, target.folderId) + intakeFolderDepth(intake.files) > maxFolderDepth;
    if (folderPaths.length > 0 && (!canUploadFolders || tooDeep)) {
      const max = String(maxFolderDepth);
      if (looseFiles.length > 0) {
        uploads.add(looseFiles, target);
        notify.error(
          !canUploadFolders
            ? t('The files are being uploaded, the folders are not: folders cannot be uploaded here.')
            : t('The files are being uploaded, the folders are not: they go deeper than %max% levels here.', { replacements: { max } })
        );
      } else {
        notify.error(
          !canUploadFolders
            ? t('Folders cannot be uploaded here: upload their files.')
            : t('The folders go deeper than %max% levels here: upload a part of them.', { replacements: { max } })
        );
      }
      return;
    }
    if (looseFiles.length > 0) uploads.add(looseFiles, target);
    if (folderPaths.length === 0) return;
    const folderIdByKey = new Map<string, FileItemId | null>([['', target.folderId]]);
    for (const folderPath of folderPaths) {
      const parentFolderId = folderIdByKey.get(intakeFolderKey(folderPath.slice(0, -1)));
      // a folder whose parent could not be created is left out with it: the parent's message says so
      if (parentFolderId === undefined) continue;
      const name = folderPath[folderPath.length - 1] as string;
      const existing = folders.find(folder => sameFileId(folder.parentId, parentFolderId) && folder.name === name);
      try {
        folderIdByKey.set(intakeFolderKey(folderPath), existing?.id ?? (await actions.createFolder({ areaKey, parentFolderId, name })).id);
      } catch (error) {
        const path = intakeFolderKey(folderPath);
        const hasSubfolders = folderPaths.some(other => other.length > folderPath.length && intakeFolderKey(other).startsWith(`${path}/`));
        const message = hasSubfolders
          ? t('The folder “%name%” could not be created: it and its subfolders are left out.', { replacements: { name: path } })
          : t('The folder “%name%” could not be created.', { replacements: { name: path } });
        // the message names what is left out; the server's reason goes beneath it
        const reason = normalizeDddError(error, message).message;
        notify.error(message, reason !== message ? { description: reason } : undefined);
      }
    }
    for (const [folderKey, folderFiles] of filesByFolder) {
      const folderId = folderIdByKey.get(folderKey);
      if (folderKey === '' || folderId === undefined) continue;
      uploads.add(folderFiles, { areaKey, folderId, label: folderKey.split('/').at(-1) ?? folderKey, links: [] });
    }
    for (const name of intakeTopFolderNames(intake.files)) {
      if (folderIdByKey.has(name)) notify.success(t('Folder “%name%” is being uploaded', { replacements: { name } }));
    }
  };
  // a paste of files while the manager has the focus (or nothing has it): no text field, no dialog over the manager
  const fileListRegionRef = useRef<HTMLDivElement>(null);
  const takePastedFilesRef = useRef<(event: ClipboardEvent) => void>(() => undefined);
  takePastedFilesRef.current = (event: ClipboardEvent) => {
    if (event.defaultPrevented || !canUploadHere || !isPasteOfFiles(event.clipboardData) || !event.clipboardData) return;
    const active = document.activeElement;
    const region = fileListRegionRef.current;
    if (!region || !region.isConnected) return;
    if (active instanceof HTMLElement && (active.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName))) return;
    if (!pasteReachesFileManager(active, region)) return;
    event.preventDefault();
    void readTransferredFiles(event.clipboardData).then(intake => addIntake(intake, uploadTarget));
  };
  useEffect(() => {
    const takePastedFiles = (event: ClipboardEvent) => takePastedFilesRef.current(event);
    document.addEventListener('paste', takePastedFiles);
    return () => document.removeEventListener('paste', takePastedFiles);
  }, []);

  const [draggingFiles, setDraggingFiles] = useState(false);
  const dragDepth = useRef(0);
  // Desktop files carry `Files`; a move of the manager carries its own type and never starts an upload.
  const carriesFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer.types).includes('Files') && !Array.from(event.dataTransfer.types).includes(FILE_MANAGER_DRAG_TYPE);
  const uploadDropHandlers = canUploadHere
    ? {
        onDragEnter: (event: DragEvent) => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          dragDepth.current += 1;
          setDraggingFiles(true);
        },
        onDragOver: (event: DragEvent) => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        },
        onDragLeave: (event: DragEvent) => {
          if (!carriesFiles(event)) return;
          dragDepth.current = Math.max(dragDepth.current - 1, 0);
          if (dragDepth.current === 0) setDraggingFiles(false);
        },
        onDrop: (event: DragEvent) => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          dragDepth.current = 0;
          setDraggingFiles(false);
          void readTransferredFiles(event.dataTransfer).then(intake => addIntake(intake, uploadTarget));
        },
      }
    : {};

  // ─── Columns and cards ─────────────────────────────────────────────────────────────────────────────────────────
  // a state is shown only where it deviates: checked (or released unchecked where no check runs) is the normal case
  const scanDeviates = (file: FileView) => !file.isFolder && file.scanStatus !== 'CLEAN' && !(file.scanStatus === 'SKIPPED' && !features.malwareScan);
  const hasStatusMarks = (file: FileView) =>
    scanDeviates(file) || (isFileReleased(file.scanStatus) && newestVersionStateOf(file) !== null) || Boolean(workingCopyLabel && file.hasWorkingCopyChanges);
  const renderStatusMarks = (file: FileView) => (
    <>
      {scanDeviates(file) && <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} />}
      {isFileReleased(file.scanStatus) && newestVersionStateOf(file) !== null && (
        <StatusBadge value={newestVersionStateOf(file) ?? 'checking'} map={FILE_NEWEST_VERSION_STATE} />
      )}
      {workingCopyLabel && file.hasWorkingCopyChanges && (
        <StatusBadge
          tone="info"
          label={workingCopyLabel}
          icon={FilePen}
          title={capabilities?.workingCopy?.description ?? t('A working copy holds changes that are not saved yet.')}
        />
      )}
    </>
  );
  /** After a file's name: where a copy came from (an icon with its tooltip). */
  const renderFileMarks = (file: FileView) => <FileOriginMark file={file} />;
  const kindLabelOf = (entry: FileManagerEntry): string =>
    entry.kind === 'folder' ? fileKindLabelOf({ family: 'FOLDER' }, t) : fileKindLabelOf({ ...entry.file, isFolder: entry.file.isFolder }, t);
  // the columns of the list views, as the person chose them per view (boards DS-14 / DS-15; grid: none)
  const columnView: 'table' | 'compact' = compactList ? 'compact' : 'table';
  const visibleColumns = visibleFileListColumnsOf(
    listPreferences.preferences.views[columnView]?.columns,
    DEFAULT_FILE_LIST_COLUMNS[columnView],
    fileListColumnOrderOf(columnView)
  );
  const shows = (column: FileListColumn) => visibleColumns.includes(column);
  const chooseColumns = (next: readonly FileListColumn[] | null) => listPreferences.rememberColumns(columnView, next);
  /** The column button of the toolbar (list views only) and the same menu by a right click on the header. */
  const columnsButton =
    displayMode === 'grid' ? null : (
      <FileColumnsButton columns={fileListColumnOrderOf(columnView)} visible={visibleColumns} onChange={chooseColumns} />
    );
  const [columnMenuAnchor, setColumnMenuAnchor] = useState<{ x: number; y: number } | null>(null);
  const openColumnMenu = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setColumnMenuAnchor({ x: event.clientX, y: event.clientY });
  };
  const sortKeyOf = (column: FileListColumn) => (features.orders.includes(column) ? column : undefined);
  const uploaderOf = (entry: FileManagerEntry): { name: string | null | undefined; full: string | null } =>
    entry.kind === 'folder'
      ? { name: entry.folder.createdBy, full: personWithOnBehalfOf(entry.folder.createdBy, entry.folder.createdOnBehalfOf, t) }
      : inTrash
        ? { name: entry.file.deletedBy, full: entry.file.deletedBy ?? null }
        : { name: entry.file.uploadedBy, full: personWithOnBehalfOf(entry.file.uploadedBy, entry.file.uploadedOnBehalfOf, t) };
  const fileColumn = (
    column: FileListColumn,
    definition: Omit<EntityListColumn<FileManagerEntry>, 'id' | 'header' | 'sortKey' | 'sortStart'>
  ): EntityListColumn<FileManagerEntry>[] => {
    if (!shows(column)) return [];
    const { label, context: labelContext } = FILE_LIST_COLUMN_LABELS[column];
    const sortKey = inTrash ? undefined : sortKeyOf(column);
    return [
      {
        id: column,
        header: column === 'uploader' && inTrash ? t('Deleted by') : labelContext ? t(label, { context: labelContext }) : t(label),
        sortKey,
        sortStart: isFileListOrder(column) ? defaultFileSortDirectionOf(column) : undefined,
        cellClassName: ROW_CELL_CLASS,
        ...definition,
      },
    ];
  };
  const columns: EntityListColumn<FileManagerEntry>[] = [
    {
      id: 'name',
      header: t('Name', { context: 'file-name' }),
      sortKey: inTrash ? undefined : sortKeyOf('name'),
      // the name takes the rest of the width and shortens in the middle (min 180 px)
      className: 'w-full max-w-0 min-w-[180px]',
      cellClassName: ROW_CELL_CLASS,
      cell: entry =>
        entry.kind === 'folder' ? (
          <span className="flex min-w-0 items-center gap-2.5">
            <FileTypeIcon family="FOLDER" size="row" />
            <FolderNameCell folder={entry.folder} draggable={dragEnabled} dropTarget={dropTargetOf(entry.folder.id, entry.folder.name)} />
          </span>
        ) : (
          <span className="flex min-w-0 items-center gap-2.5">
            <FileFamilyIcon family={entry.file.isFolder ? 'FOLDER' : entry.file.family} extension={entry.file.extension} size="row" />
            <FileNameCell file={entry.file} dragItem={dragEnabled ? dragItemFor(entry.file) : null} />
            {renderFileMarks(entry.file)}
          </span>
        ),
    },
    // The Folder column only where a list spans folders (search, filters).
    ...(context || !filterActive
      ? []
      : [
          {
            id: 'folder',
            header: t('Folder', { context: 'file-location' }),
            // at most 160 px, cut at the end: the name keeps the room (board DS-15)
            className: 'w-[160px] max-w-[160px]',
            cellClassName: ROW_CELL_CLASS,
            cell: (entry: FileManagerEntry) =>
              entry.kind === 'folder' ? (
                <EmptyValue />
              ) : (
                <span className="block truncate text-muted-foreground" title={folderNameOf(entry.file) ?? rootLabel}>
                  {folderNameOf(entry.file) ?? rootLabel}
                </span>
              ),
          },
        ]),
    ...(features.links
      ? [
          {
            id: 'links',
            header: t('Links', { context: 'file-links' }),
            className: 'min-w-40',
            cellClassName: ROW_CELL_CLASS,
            cell: (entry: FileManagerEntry) => (entry.kind === 'folder' ? <EmptyValue /> : <FileLinkChips links={entry.file.links} kinds={linkKinds} />),
          },
        ]
      : []),
    ...fileColumn('size', {
      className: 'w-[84px] text-right',
      align: 'end',
      cell: entry => (
        <span className="whitespace-nowrap tabular-nums">
          {entry.kind === 'folder' ? (folderSizeLabel(entry.folder, t) ?? <EmptyValue />) : entry.file.isFolder ? <EmptyValue /> : fileSizeLabelOf(entry.file)}
        </span>
      ),
    }),
    ...(inTrash
      ? []
      : [
          ...fileColumn('updated', {
            className: 'w-[138px]',
            cell: entry => (
              <FileDateText
                value={entry.kind === 'folder' ? (entry.folder.updatedAt ?? entry.folder.createdAt) : (entry.file.updatedAt ?? entry.file.createdAt)}
                className="text-muted-foreground"
              />
            ),
          }),
          ...fileColumn('created', {
            className: 'w-[100px]',
            cell: entry => (
              <FileDateText value={entry.kind === 'folder' ? entry.folder.createdAt : entry.file.createdAt} dateOnly className="text-muted-foreground" />
            ),
          }),
        ]),
    // the kind never shortens: its column fits "PowerPoint presentation"
    ...fileColumn('kind', {
      className: 'w-[190px]',
      cell: entry => <span className="whitespace-nowrap text-muted-foreground">{kindLabelOf(entry)}</span>,
    }),
    ...fileColumn('extension', {
      className: 'w-[64px]',
      cell: entry => <FileExtensionText extension={entry.kind === 'file' && !entry.file.isFolder ? entry.file.extension : null} />,
    }),
    // a state only where it deviates (being checked, refused, failed, unsaved changes)
    ...fileColumn('status', {
      className: 'w-[112px]',
      cell: entry =>
        entry.kind === 'folder' || entry.file.isFolder || !hasStatusMarks(entry.file) ? null : (
          <span className="flex flex-wrap gap-1">{renderStatusMarks(entry.file)}</span>
        ),
    }),
    ...fileColumn('uploader', {
      className: 'w-[118px] max-w-[140px]',
      cell: entry => {
        const person = uploaderOf(entry);
        return <FilePersonText name={person.name} full={person.full} />;
      },
    }),
    ...(inTrash
      ? [
          {
            id: 'deleted',
            header: t('Deleted', { context: 'file-date' }),
            cellClassName: ROW_CELL_CLASS,
            cell: (entry: FileManagerEntry) => (entry.kind === 'file' ? <DateCell value={entry.file.deletedAt} /> : null),
          },
          {
            id: 'purge',
            header: t('Removed for good'),
            cellClassName: ROW_CELL_CLASS,
            cell: (entry: FileManagerEntry) => (entry.kind === 'file' ? <DateCell value={entry.file.purgeAfter} format="date" /> : null),
          },
        ]
      : []),
    {
      id: 'actions',
      header: <span className="sr-only">{t('Actions', { context: 'table-column' })}</span>,
      className: inTrash ? 'w-24 text-right' : 'w-10 text-right',
      cellClassName: ROW_CELL_CLASS,
      // "⋯": the same menu as a right click on the row (the trash keeps its restore / delete buttons)
      cell: entry =>
        entry.kind === 'file' && inTrash ? (
          <FileItemActions
            file={entry.file}
            handlers={handlers}
            inTrash={inTrash}
            canWrite={canWriteHere}
            writesAllowed={writesAllowed}
            hasTrash={features.trash}
            hidesUnavailable={compact}
          />
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-muted-foreground"
            data-row-action-ignore
            aria-label={
              entry.kind === 'folder'
                ? t('Actions for the folder %name%', { replacements: { name: entry.folder.name } })
                : t('Actions for %name%', { replacements: { name: entry.file.name } })
            }
            aria-haspopup="menu"
            onClick={event => openEntryMenu(entry, event.currentTarget)}
          >
            <MoreHorizontal />
          </Button>
        ),
    },
  ];

  const rowAction = useCallback(
    (entry: FileManagerEntry) =>
      entry.kind === 'folder'
        ? () => navigate({ kind: 'folder', folderId: entry.folder.id })
        : entry.file.isFolder
          ? null
          : () => drawer.openEdit(entry.file.id),
    [navigate, drawer]
  );

  // ─── Selection visuals: runs in the table, clicks on rows and tiles ──────────────────────────────────────────────
  const selectionRuns = useMemo(() => fileSelectionRunsOf(orderedKeys, key => selection.isSelected(key)), [orderedKeys, selection]);
  const tableRowClassName = (entry: FileManagerEntry): string => {
    const key = getKey(entry);
    const position = selectionRuns.positions.get(key);
    if (position) return cn(TABLE_RUN_CLASS.base, TABLE_RUN_CLASS[position]);
    return cn(TABLE_ROW_CLASS, selectionRuns.beforeRun.has(key) && 'border-transparent');
  };
  const onRowClick = (entry: FileManagerEntry, modifiers: { toggle: boolean; range: boolean }) => clickSelect(getKey(entry), modifiers);
  const tableSort = inTrash ? null : { key: sort.orderBy, direction: sort.direction };
  const onTableSortChange = (next: { key: string; direction: 'asc' | 'desc' } | null) => {
    if (next && isFileListOrder(next.key)) changeSort({ orderBy: next.key, direction: next.direction });
  };

  const anySelected = selection.count > 0;
  const renderCard = ({ item, onActivate }: { item: FileManagerEntry; onActivate?: (() => void) | null }) =>
    item.kind === 'folder' ? (
      <FolderCard
        folder={item.folder}
        depth={folderDepth(folders, item.folder.id)}
        onOpen={() => navigate({ kind: 'folder', folderId: item.folder.id })}
        actions={folderActions}
        writesAllowed={writesAllowed}
        maxFolderDepth={maxFolderDepth}
        draggable={dragEnabled}
        dropTarget={dropTargetOf(item.folder.id, item.folder.name)}
        data-row-key={`folder-${String(item.folder.id)}`}
        onSelectClick={modifiers => clickSelect(getKey(item), modifiers)}
        selected={selection.isItemSelected(item)}
        onOpenMenu={button => openEntryMenu(item, button)}
      />
    ) : (
      <FileCard
        file={item.file}
        onActivate={onActivate ?? rowAction(item)}
        handlers={handlers}
        inTrash={inTrash}
        canWrite={canWriteHere}
        writesAllowed={writesAllowed}
        dragItem={dragEnabled ? dragItemFor(item.file) : null}
        linkKinds={features.links ? linkKinds : undefined}
        hasTrash={features.trash}
        hidesUnavailable={compact}
        workingCopyLabel={workingCopyLabel}
        data-row-key={`file-${String(item.file.id)}`}
        onSelectClick={inTrash ? undefined : modifiers => clickSelect(getKey(item), modifiers)}
        selected={selection.isItemSelected(item)}
        onOpenMenu={button => openEntryMenu(item, button)}
        kindLabel={kindLabelOf(item)}
        tileImageFit={tileImageFit}
        selection={
          canWriteHere
            ? {
                selected: selection.isItemSelected(item),
                onSelectedChange: selected => selection.setItemSelected(item, selected),
                anySelected,
                disabled: busy,
              }
            : undefined
        }
      />
    );
  /**
   * The tiles (board DS-13): folders in their grid, then the files under a heading; as many columns of at least `--file-tile-min-width` (default 200 px)
   * as the manager's width holds (`FILE_TILE_GRID_CLASS`), so a wider list gets more tiles, never flat strips.
   */
  const renderTiles = (items: FileManagerEntry[]) => {
    const folderTiles = items.filter(item => item.kind === 'folder');
    const fileTiles = items.filter(item => item.kind === 'file');
    const gridClass = FILE_TILE_GRID_CLASS;
    return (
      <div className="@container flex flex-col gap-3">
        {folderTiles.length > 0 && <div data-slot="file-tile-grid" className={gridClass}>{folderTiles.map(item => <Fragment key={getKey(item)}>{renderCard({ item })}</Fragment>)}</div>}
        {folderTiles.length > 0 && fileTiles.length > 0 && (
          <h3 className="px-0.5 pt-1 text-xs font-bold tracking-[0.1em] text-muted-foreground uppercase">{t('Files', { context: 'files-label' })}</h3>
        )}
        {fileTiles.length > 0 && (
          <div data-slot="file-tile-grid" className={gridClass}>
            {fileTiles.map(item => (
              <Fragment key={getKey(item)}>{renderCard({ item, onActivate: rowAction(item) })}</Fragment>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ─── Toolbar and bulk bar ──────────────────────────────────────────────────────────────────────────────────────
  const targetOptions = useMemo<FilterOption[]>(() => {
    const kindLabel = (kind: string) => {
      const label = linkKinds?.find(candidate => candidate.kind === kind)?.label;
      return label ? t(label) : kind;
    };
    return flattenLinkTargets(linkTargets.data?.targets ?? []).map(target => ({
      value: `${target.kind}:${String(target.id)}`,
      label: `${target.name} (${kindLabel(target.kind)})`,
    }));
  }, [linkTargets.data, linkKinds, t]);

  const familyOptions = useMemo<FilterOption[]>(() => FILE_FAMILIES.map(value => ({ value, label: t(FILE_FAMILY_LABELS[value]) })), [t]);
  const linkOptions = useMemo<FilterOption[]>(
    () => LINK_OPTIONS.map(option => ({ ...option, label: t(option.label, { context: 'file-link-filter' }) })),
    [t]
  );
  const mineOptions = useMemo<FilterOption[]>(
    () => MINE_OPTIONS.map(option => ({ ...option, label: t(option.label, { context: 'file-uploader-filter' }) })),
    [t]
  );
  const orderOptions = useMemo<FilterOption[]>(
    () => features.orders.flatMap(value => {
      const label = ORDER_LABELS[value];
      return label ? [{ value, label: t(label, { context: 'file-order' }) }] : [];
    }),
    [features.orders, t]
  );

  // The floating bar of a selection (board DS-19): ZIP (or the files' downloads), move, delete; the trash restores
  // and deletes for good. Writes switched off say why.
  const lockedReason = writesAllowed ? undefined : lockedMessage;
  const selectionActions: FileSelectionBarAction[] = inTrash
    ? [
        ...(features.restore && canWriteHere
          ? [{ key: 'restore', label: t('Restore', { context: 'action' }), icon: <ArchiveRestore aria-hidden />, onClick: () => void restoreFiles(selectedFiles), disabled: !writesAllowed || busy, disabledReason: lockedReason }]
          : []),
        ...(features.purge && canWriteHere
          ? [{ key: 'purge', label: t('Delete permanently'), icon: <Trash2 aria-hidden />, onClick: () => void purgeFiles(selectedFiles), disabled: !writesAllowed || busy, disabledReason: lockedReason, destructive: true }]
          : []),
      ]
    : [
        downloadsAsZip(selectedFiles, selectedFolders)
          ? { key: 'zip', label: t('ZIP', { context: 'file-selection' }), icon: <Download aria-hidden />, onClick: () => void downloadEntries(selectedFiles, selectedFolders), loading: preparingArchive }
          : {
              key: 'download',
              label: t('Download', { context: 'action' }),
              icon: <Download aria-hidden />,
              onClick: () => void download(selectedFiles),
              disabled: !selectedFiles.some(file => isFileReleased(file.scanStatus)),
              disabledReason: selectedFolders.length > 0 && selectedFiles.length === 0 ? t('Folders cannot be downloaded here') : t('The download unlocks after the malware check'),
            },
        ...(canWriteHere
          ? [
              { key: 'move', label: t('Move', { context: 'action' }), icon: <FolderInput aria-hidden />, onClick: () => setMoveRequest({ files: selectedFiles, folders: selectedFolders }), disabled: !writesAllowed || busy, disabledReason: lockedReason },
              // links are a file's: offered only while no folder is selected
              ...(features.bulkLinks && selectedFolders.length === 0
                ? [{ key: 'link', label: t('Edit links'), icon: <Link2 aria-hidden />, onClick: () => setLinkRequest(selectedFiles), disabled: !writesAllowed || busy, disabledReason: lockedReason }]
                : []),
              ...(features.exports
                ? exportTargetsFor(capabilities?.exports, selectedFiles).map<FileSelectionBarAction>(target => ({
                    key: `export-${target.key}`,
                    label: exportActionLabelOf(target, filesForExportTarget(target, selectedFiles).length, selectedFiles.length, t),
                    icon: target.icon ?? <FileOutput aria-hidden />,
                    onClick: () => requestExport(target, selectedFiles),
                    disabled: !writesAllowed,
                    disabledReason: lockedReason,
                  }))
                : []),
              {
                key: 'delete',
                label: t('Delete', { context: 'action' }),
                icon: <Trash2 aria-hidden />,
                onClick: () => void trashEntries(selectedFiles, selectedFolders),
                disabled: !writesAllowed || busy,
                disabledReason: lockedReason,
                destructive: true,
              },
            ]
          : []),
      ];
  const bulkBar = <FileSelectionBar count={selection.count} actions={selectionActions} onClear={selection.clear} />;

  const showTree = !context && !compact;
  const anyFilter = features.familyFilter || features.links || features.uploadedByMeFilter || features.createdFilter || orderOptions.length > 1;
  const toolbar = (
    <EntityListToolbar
      search={
        inTrash
          ? undefined
          : {
              value: values.q,
              onChange: value => setValue('q', value),
              // with the navigator the field searches the open place only, and says so ("Search in “Marketing”…")
              // names, and with a content search the files' words and meaning (the adapter decides): no "file names"
              placeholder: navigator && area ? t('Search in “%name%”…', { replacements: { name: rootLabel } }) : t('Search files…', { context: 'file-search' }),
              'aria-label': t('Search files', { context: 'file-search' }),
            }
      }
      filters={
        inTrash || !anyFilter ? undefined : (
          <FilterPanel>
            {orderOptions.length > 1 && (
              <FilterSelect
                label={t('Sort by', { context: 'file-order' })}
                allLabel={t(ORDER_LABELS[features.orders[0] ?? 'name'] ?? ORDER_LABELS.name ?? m('Name', { context: 'file-order' }), { context: 'file-order' })}
                options={orderOptions.slice(1)}
                value={values.order}
                onChange={value => setValue('order', value)}
              />
            )}
            {features.familyFilter && (
              <FilterSelect
                label={t('Type', { context: 'file-type' })}
                allLabel={t('All types')}
                options={familyOptions}
                value={values.family}
                onChange={value => setValue('family', value)}
              />
            )}
            {features.links && !context && (
              <>
                <FilterSelect
                  label={t('Links', { context: 'file-links' })}
                  allLabel={t('Any', { context: 'filter-option' })}
                  options={linkOptions}
                  value={values.link}
                  onChange={value => setValue('link', value)}
                />
                <FilterSelect
                  label={t('Linked to')}
                  allLabel={t('Anything', { context: 'filter-option' })}
                  options={targetOptions}
                  value={values.target}
                  onChange={value => setValue('target', value)}
                />
              </>
            )}
            {features.uploadedByMeFilter && (
              <FilterSelect
                label={t('Uploaded by')}
                allLabel={t('Anyone')}
                options={mineOptions}
                value={values.mine}
                onChange={value => setValue('mine', value)}
              />
            )}
            {features.createdFilter && (
              <FilterDateRange
                label={t('Created', { context: 'file-date' })}
                from={values.from}
                to={values.to}
                onFromChange={value => setValue('from', value)}
                onToChange={value => setValue('to', value)}
              />
            )}
          </FilterPanel>
        )
      }
      activeFilterCount={inTrash ? 0 : listState.activeFilterCount}
      onClearFilters={clearFilters}
      trailing={
        inTrash || showTree ? (
          <>
            {inTrash && retentionDays !== null && (
              <span className="text-[12.5px] font-bold text-muted-foreground">
                {t('Deleted files stay here for %days% days, then they are removed for good.', { replacements: { days: retentionDays } })}
              </span>
            )}
            {showTree && (
              <Button type="button" variant="outline" size="sm" className="h-8 text-[13px] font-bold md:hidden" onClick={() => setTreeSheetOpen(true)}>
                <FolderTreeIcon />
                {t('Folders')}
              </Button>
            )}
          </>
        ) : undefined
      }
      viewToggle={
        <>
          {columnsButton}
          <EntityListViewToggle<'compact'>
          displayMode={displayMode}
          extraViews={EXTRA_VIEWS}
          onDisplayModeChange={mode => {
            listPreferences.rememberView(mode);
            setValue('view', '');
          }}
          />
        </>
      }
      bulkBar={bulkBar}
    />
  );

  // ─── Empty states ──────────────────────────────────────────────────────────────────────────────────────────────
  const emptyMessage = !areaEnabled
    ? t('Uploads and changes are switched off for this area.')
    : inTrash
      ? t('The trash is empty.')
      : context
        ? canUploadHere
          ? t('No files linked to %label% yet. Drop files here or upload.', { replacements: { label: context.label } })
          : t('No files linked to %label% yet.', { replacements: { label: context.label } })
        : currentFolderId === null
          ? canUploadHere
            ? t('No files yet. Drop files here or upload.')
            : t('No files yet.')
          : canUploadHere
            ? t('This folder is empty. Drop files here or upload.')
            : t('This folder is empty.');

  const AREA_SEARCH_URL_KEYS: Readonly<Record<keyof FileAreaSearchValues, (typeof LIST_KEYS)[number]>> = {
    q: 'sq',
    scope: 'sscope',
    family: 'sfamily',
    from: 'sfrom',
    to: 'sto',
    size: 'ssize',
    content: 'scontent',
  };
  const openAreaSearchHit = (group: FileAreaSearchGroupView, hit: FileAreaSearchHitView) => {
    const folder = hit.folderParam === '/' ? '' : hit.folderParam;
    if (onAreaKeyChange) {
      onAreaKeyChange(group.areaKey);
      setValues({ folder, tab: '', ...CLEARED_AREA_SEARCH, ...CLEARED_FILTERS });
    } else {
      setValues({ area: String(group.areaKey), folder, tab: '', ...CLEARED_AREA_SEARCH, ...CLEARED_FILTERS });
    }
    setLocationMiss(null);
    drawer.openEdit(hit.file.id);
  };
  /** A hit of the file search: its area and folder; `open` also opens the file with its preview. */
  const openFileSearchPlace = (targetAreaKey: FileAreaKey, folderParam: string, fileId: FileItemId | null) => {
    const folder = folderParam === '/' ? '' : folderParam;
    if (onAreaKeyChange) {
      onAreaKeyChange(targetAreaKey);
      setValues({ folder, tab: '', ...CLEARED_AREA_SEARCH, ...CLEARED_FILTERS });
    } else {
      setValues({ area: String(targetAreaKey), folder, tab: '', ...CLEARED_AREA_SEARCH, ...CLEARED_FILTERS });
    }
    setFileSearchOpen(false);
    setLocationMiss(null);
    if (fileId !== null) drawer.openEdit(fileId);
  };
  const openFileSearchHit = (hit: FileSearchHitView, intent: 'open' | 'folder') => openFileSearchPlace(hit.areaKey, hit.folderParam, intent === 'open' ? hit.file.id : null);
  const openRecentFile = (entry: FileSearchOpenedEntry) => openFileSearchPlace(entry.areaKey, entry.folderParam, entry.fileId);
  const fileSearchPlaceViews: FileSearchPlaceView[] = fileSearchPlaces.map(place => ({
    place,
    label:
      place === 'folder'
        ? currentFolderName
        : place === 'area'
          ? rootLabel
          : place === 'all'
            ? (search?.allAreasLabel ?? t('All areas', { context: 'file-search' }))
            : typeof search?.connectedDrives === 'object'
              ? search.connectedDrives.label
              : t('Connected drives', { context: 'file-search' }),
  }));
  const fileSearchView =
    fileSearchActive && search ? (
      <FileSearch
        options={search}
        values={fileSearchValues}
        onChange={setFileSearchValues}
        request={fileSearchRequest}
        state={fileSearchState}
        places={fileSearchPlaceViews}
        onOpenHit={openFileSearchHit}
        onOpenRecentFile={openRecentFile}
        onDeclineRecognizedFilter={declineRecognizedFilter}
        appliedRecognizedFilters={appliedRecognizedFilters}
        onSearchLiteral={() => setLiteralQueryFor(values.sq)}
        onClose={closeFileSearch}
        sources={fileSearchSources}
        placeholder={t('Search in “%name%”: name, content or meaning', { context: 'file-search', replacements: { name: fileSearchPlaceViews[0]?.label ?? rootLabel } })}
        autoFocus={fileSearchOpen}
        inputRef={fileSearchInputRef}
        tileImageFit={tileImageFit}
      />
    ) : null;
  /** The resting field of the file search (in the toolbar or the page header): focusing it opens the search. */
  const fileSearchRestField = {
    value: values.sq,
    onChange: (value: string) => {
      setValue('sq', value);
      setFileSearchOpen(true);
    },
    onFocus: () => setFileSearchOpen(true),
    placeholder: t('Search in “%name%”: name, content or meaning', { context: 'file-search', replacements: { name: fileSearchPlaceViews[0]?.label ?? rootLabel } }),
    'aria-label': t('Search files: name, content or meaning', { context: 'file-search' }),
    onClear: closeFileSearch,
    inputRef: areaSearchInputRef,
  };
  // ─── Head mode (boards DS-10, DS-12, DS-16, DS-22): head, toolbar and list on the page ground ─────────────────
  const writeLockReason = areaHeadView?.writeLockReason ?? t('You may read this area, but not change it.');
  /** Why the write actions are off: no right here, or writes are switched off on this server. */
  const writeBlockReason = !canWriteHere ? writeLockReason : !writesAllowed ? lockedMessage : undefined;
  /** A disabled control keeps its tooltip: the reason sits on a wrapper (a disabled button gets no pointer events). */
  const withReason = (control: ReactNode, reason: string | undefined, key?: string) =>
    reason ? (
      <span key={key} title={reason} className="inline-flex">
        {control}
      </span>
    ) : (
      control
    );
  const importSources = headMode && features.imports && !inTrash ? (capabilities?.imports?.sources ?? []) : [];
  const headActions = headMode ? (
    <>
      {headerActions}
      {inTrash
        ? features.emptyTrash && (
            <Button
              type="button"
              variant="danger"
              onClick={() => void emptyTrash()}
              disabled={!canWrite || !writesAllowed || busy || trash.items.length === 0}
            >
              <Trash2 />
              {t('Empty the trash')}
            </Button>
          )
        : (
            <>
              {withReason(
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => folderActions?.onCreate?.(currentFolderId)}
                  disabled={!editable || !folderActions?.onCreate || filterActive || folderDepth(folders, currentFolderId) >= maxFolderDepth}
                >
                  <FolderPlus />
                  {t('New folder')}
                </Button>,
                writeBlockReason
              )}
              {uploadActions.map(action => withReason(renderUploadAction(action, 'head'), writeBlockReason, action.key))}
            </>
          )}
    </>
  ) : null;
  const headAreaActions = headMode ? (
    <>
      {areaHeadView?.areaActions}
      {importSources.map(source =>
        withReason(
          <Button
            key={source.key}
            type="button"
            variant="secondary"
            size="sm"
            rounded="full"
            disabled={!canUploadHere}
            onClick={() => setOpenImportSourceKey(source.key)}
          >
            {source.icon ?? <FileInput aria-hidden />}
            {t(source.label)}
          </Button>,
          writeBlockReason,
          source.key
        )
      )}
      {!features.partner && renderAreaMaintenance?.({ areaKey, area: areaData, inTrash })}
      {renderAreaSettings && !features.partner && (
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          rounded="full"
          aria-label={t('Area settings')}
          title={t('Area settings')}
          onClick={() => setSettingsOpen(true)}
        >
          <Settings />
        </Button>
      )}
    </>
  ) : null;
  const headChips = headMode ? (
    <>
      {areaHeadView?.chips}
      {!canWriteHere && areaHeadView?.readOnlyChip !== false && (
        <Badge variant="neutral" title={writeLockReason} className="h-[22px] gap-1.5 px-[9px] text-xs font-semibold">
          <Eye aria-hidden />
          {t('Read only', { context: 'file-area' })}
        </Badge>
      )}
    </>
  ) : null;
  const headPath = !headMode ? null : editingPath && !inTrash ? (
    <FilePathBar initialPath={folderPathText(folders, currentFolderId)} folders={folders} onSubmit={goToLocation} onCancel={() => setEditingPath(false)} />
  ) : (
    <FileBreadcrumbs
      variant="pills"
      rootLabel={rootLabel}
      path={path}
      inTrash={inTrash}
      trailLabel={filterActive && !inTrash ? searchTrailLabel : undefined}
      onNavigate={folderId => {
        clearFilters();
        navigate({ kind: 'folder', folderId });
      }}
      dropAreaKey={dragEnabled ? areaKey : undefined}
      siblingsOf={parentId => siblingFolders(folders, parentId)}
      onEditPath={inTrash ? undefined : () => setEditingPath(true)}
      leadingCrumbs={areaHeadView?.pathLeading ?? area?.leadingCrumbs ?? undefined}
      leadingIcon={areaHeadView?.pathIcon}
      onCopyPath={inTrash ? undefined : () => void copyText(folderPathText(folders, currentFolderId), t('Path copied'))}
    />
  );
  const headMeta = !headMode
    ? null
    : (areaHeadView?.meta ??
      (areaHeadView?.hideUsage ? null : (
        <QuotaPill
          variant="meter"
          usedBytes={areaData?.usedBytes}
          quotaBytes={areaData?.quotaBytes}
          isLoading={areaQuery.isLoading}
          note={areaData?.quotaNote}
          parts={areaData?.usageParts}
        />
      )));

  // the toolbar's filters: the Filter popover's fields and the active filters as chips
  const rangeLabelOf = (from: string, to: string): string => {
    const presetId = dateRangePresetOf({ from, to });
    const preset = DEFAULT_DATE_RANGE_PRESETS.find(candidate => candidate.id === presetId && candidate.resolve);
    return preset ? t(preset.label, preset.context ? { context: preset.context } : undefined) : `${from ? formatDate(from) : '…'} – ${to ? formatDate(to) : '…'}`;
  };
  const uploaderOptions = useMemo<FilterOption[]>(
    () => (uploaders.data?.uploaders ?? []).map(uploader => ({ value: uploader.key, label: uploader.name })),
    [uploaders.data]
  );
  const typeLabelsOf = (value: string) =>
    parseFileTypeFilters(value)
      .map(filter => t(FILE_TYPE_FILTER_LABELS[filter], { context: 'file-type-filter' }))
      .join(', ');
  const familyLabel = isFamily(values.family) ? t(FILE_FAMILY_LABELS[values.family]) : values.family;
  const meLabel = t('Me', { context: 'file-uploader-filter' });
  const chipLabelOf = (key: ReturnType<typeof fileFilterChipsOf>[number]['key']): string => {
    switch (key) {
      case 'types':
        return t('Kind: %kinds%', { replacements: { kinds: typeLabelsOf(values.types) } });
      case 'family':
        return t('Kind: %kinds%', { replacements: { kinds: familyLabel } });
      case 'updated':
        return t('Changed: %range%', { replacements: { range: rangeLabelOf(values.ufrom, values.uto) } });
      case 'created':
        return t('Created: %range%', { replacements: { range: rangeLabelOf(values.from, values.to) } });
      case 'by':
        return t('Uploaded by: %name%', { replacements: { name: uploaderOptions.find(option => option.value === values.by)?.label ?? values.by } });
      case 'mine':
        return t('Uploaded by: %name%', { replacements: { name: meLabel } });
      case 'link':
        return linkOptions.find(option => option.value === values.link)?.label ?? values.link;
      case 'target':
        return t('Linked to: %name%', { replacements: { name: targetOptions.find(option => option.value === values.target)?.label ?? values.target } });
    }
  };
  const activeFilterChips =
    headMode && !inTrash
      ? fileFilterChipsOf(Object.fromEntries(FILTER_KEYS.map(key => [key, supportsFilterKey(key) ? values[key] : ''])))
      : [];
  const filterChipViews: FileFilterChipView[] = activeFilterChips.map(chip => ({
    key: chip.key,
    label: chipLabelOf(chip.key),
    onRemove: () => setValues(clearedFileFilterValuesOf(chip.clears)),
  }));
  // the popover's filters (the type menu has its own button)
  const popoverFilterCount = activeFilterChips.filter(chip => chip.key !== 'types').length;
  const resetPopoverFilters = () => setValues(clearedFileFilterValuesOf(['family', 'ufrom', 'uto', 'from', 'to', 'by', 'mine', 'link', 'target']));
  const headFilterFields =
    headMode && !inTrash ? (
      <>
        {features.updatedFilter && (
          <FilterDateRange
            label={t('Changed', { context: 'file-date' })}
            presets
            from={values.ufrom}
            to={values.uto}
            onFromChange={value => setValue('ufrom', value)}
            onToChange={value => setValue('uto', value)}
            onRangeChange={range => setValues({ ufrom: range.from, uto: range.to })}
          />
        )}
        {features.uploadedByFilter ? (
          <FilterSelect
            label={t('Uploaded by')}
            allLabel={t('Anyone')}
            options={uploaderOptions}
            value={values.by}
            onChange={value => setValue('by', value)}
            isLoading={uploaders.isLoading}
          />
        ) : (
          features.uploadedByMeFilter && (
            <FilterSelect label={t('Uploaded by')} allLabel={t('Anyone')} options={mineOptions} value={values.mine} onChange={value => setValue('mine', value)} />
          )
        )}
        {features.createdFilter && (
          <FilterDateRange
            label={t('Created', { context: 'file-date' })}
            presets
            from={values.from}
            to={values.to}
            onFromChange={value => setValue('from', value)}
            onToChange={value => setValue('to', value)}
            onRangeChange={range => setValues({ from: range.from, to: range.to })}
          />
        )}
        {features.familyFilter && !features.typesFilter && (
          <FilterSelect label={t('Type', { context: 'file-type' })} allLabel={t('All types')} options={familyOptions} value={values.family} onChange={value => setValue('family', value)} />
        )}
        {features.links && (
          <>
            <FilterSelect
              label={t('Links', { context: 'file-links' })}
              allLabel={t('Any', { context: 'filter-option' })}
              options={linkOptions}
              value={values.link}
              onChange={value => setValue('link', value)}
            />
            <FilterSelect
              label={t('Linked to')}
              allLabel={t('Anything', { context: 'filter-option' })}
              options={targetOptions}
              value={values.target}
              onChange={value => setValue('target', value)}
            />
          </>
        )}
        {displayMode === 'grid' && orderOptions.length > 1 && (
          <FilterSelect
            label={t('Sort by', { context: 'file-order' })}
            allLabel={t(ORDER_LABELS[features.orders[0] ?? 'name'] ?? ORDER_LABELS.name ?? m('Name', { context: 'file-order' }), { context: 'file-order' })}
            options={orderOptions.slice(1)}
            value={values.order}
            onChange={value => setValue('order', value)}
          />
        )}
      </>
    ) : null;
  const hasPopoverFilters =
    features.updatedFilter ||
    features.uploadedByFilter ||
    features.uploadedByMeFilter ||
    features.createdFilter ||
    (features.familyFilter && !features.typesFilter) ||
    features.links ||
    (displayMode === 'grid' && orderOptions.length > 1);
  // the column menu (board DS-15): `columnsButton` of the columns block
  const headToolbar = headMode ? (
    <FileListToolbar
      search={
        inTrash
          ? undefined
          : fileSearchOn
            ? fileSearchRestField
            : {
              value: everywhere ? values.sq : values.q,
              onChange: value => setValue(everywhere ? 'sq' : 'q', value),
              placeholder: everywhere
                ? t('Search in all places …', { context: 'file-search' })
                : t('Search in “%name%”…', { replacements: { name: currentFolderName } }),
              'aria-label': everywhere
                ? t('Search in all places', { context: 'file-search' })
                : t('Search in this folder and its subfolders', { context: 'file-search' }),
              onClear: () => (everywhere ? setValues(CLEARED_AREA_SEARCH) : setValue('q', '')),
              onKeyDown: event => {
                if (event.key !== 'Escape') return;
                if (everywhere) setValues(CLEARED_AREA_SEARCH);
                else setValue('q', '');
              },
              inputRef: areaSearchInputRef,
            }
      }
      scope={areaSearch && !inTrash ? { value: everywhere ? 'everywhere' : 'here', onChange: changeSearchScope } : null}
      types={
        features.typesFilter && !inTrash && !everywhere
          ? { value: typeFilters, onChange: next => setValue('types', formatFileTypeFilters(next)), counts: typeCounts.data?.counts ?? null, onOpenChange: setTypeMenuOpen }
          : null
      }
      filters={hasPopoverFilters && !inTrash && !everywhere ? headFilterFields : undefined}
      filterCount={popoverFilterCount}
      onResetFilters={resetPopoverFilters}
      onFiltersOpenChange={open => {
        if (open) setUploadersWanted(true);
      }}
      columns={columnsButton}
      view={
        everywhere && showAreaSearch
          ? null
          : {
              value: displayMode,
              onChange: mode => {
                listPreferences.rememberView(mode);
                setValue('view', '');
              },
            }
      }
      trailing={
        <>
          {inTrash && retentionDays !== null && (
            <span className="text-[12.5px] font-bold text-muted-foreground">
              {t('Deleted files stay here for %days% days, then they are removed for good.', { replacements: { days: retentionDays } })}
            </span>
          )}
          {showTree && (
            <Button type="button" variant="secondary" size="sm" rounded="full" className="md:hidden" onClick={() => setTreeSheetOpen(true)}>
              <FolderTreeIcon />
              {t('Folders')}
            </Button>
          )}
        </>
      }
    />
  ) : null;
  const filterSummary =
    filterChipViews.length > 0 && !list.isLoading && !list.hasMore ? t('{count, plural, one {# entry} other {# entries}}', { count: entries.length }) : undefined;

  // the list card's states (DS-22): loading, error, empty, no results — the head and the toolbar stay
  const listFailure = list.isError ? (list.failure ?? null) : null;
  const listStateKind = fileListStateOf({
    isLoading: list.isLoading || (foldersQuery.isLoading && !inTrash),
    isError: list.isError,
    // a known reason (the folder is gone, no access, the source is down) wins over the folders the tree still knows
    count: listFailure ? 0 : entries.length,
    filterActive: !inTrash && filterActive,
  });
  const headListState =
    !headMode || listStateKind === 'rows' ? null : listStateKind === 'loading' ? (
      <FileListLoading label={inTrash ? t('Loading the trash') : t('Loading “%name%” …', { replacements: { name: currentFolderName } })} />
    ) : listStateKind === 'error' ? (
      // the adapter's reason when it knows one (a connected drive: provider gone, folder gone, access gone; DS-22)
      <FileStateNotice
        tone={listFailure?.kind === 'folderMissing' ? 'warning' : listFailure?.kind === 'noAccess' ? 'mute' : 'error'}
        role="alert"
        icon={listFailure?.kind === 'folderMissing' ? <TriangleAlert /> : listFailure?.kind === 'noAccess' ? <Lock /> : <CloudOff />}
        title={listFailure?.title ?? t('The files could not be loaded.')}
        description={listFailure ? (listFailure.description ?? undefined) : t('Nothing was changed. Try again in a moment.')}
        actions={
          <>
            {list.refetch && listFailure?.kind !== 'noAccess' && (
              <Button type="button" variant={listFailure?.kind === 'folderMissing' ? 'secondary' : 'ink'} onClick={() => list.refetch?.()}>
                <RefreshCw />
                {listFailure?.kind === 'folderMissing' ? t('Check again') : t('Try again')}
              </Button>
            )}
            {listFailure && listFailure.kind !== 'unavailable' && !inTrash && currentFolderId !== null && (
              <Button type="button" variant="secondary" onClick={() => navigate({ kind: 'folder', folderId: null })}>
                {t('Back to “%name%”', { replacements: { name: rootLabel } })}
              </Button>
            )}
          </>
        }
      />
    ) : listStateKind === 'noResults' ? (
      <FileStateNotice
        icon={<Search />}
        title={t('Nothing matches your search and filters')}
        description={t('The search and the filters find nothing in “%name%”.', { replacements: { name: rootLabel } })}
        actions={
          <Button type="button" variant="secondary" onClick={clearFilters}>
            {t('Reset all', { context: 'file-filters' })}
          </Button>
        }
      />
    ) : inTrash ? (
      <FileStateNotice icon={<Trash2 />} title={t('The trash is empty.')} />
    ) : canUploadHere ? (
      <FileStateNotice
        tone="brand"
        icon={<Upload />}
        title={t('This folder is empty')}
        description={
          features.malwareScan
            ? t('Drop files here or upload them. They are checked, then stored.')
            : t('Drop files here or upload them.')
        }
        actions={
          <>
            {[...uploadActions].reverse().map(action => renderUploadAction(action, 'head'))}
            {folderActions?.onCreate && folderDepth(folders, currentFolderId) < maxFolderDepth && (
              <Button type="button" variant="secondary" onClick={() => folderActions.onCreate?.(currentFolderId)}>
                <FolderPlus />
                {t('New folder')}
              </Button>
            )}
          </>
        }
      />
    ) : (
      <FileStateNotice icon={<FolderOpen />} title={t('This folder is empty')} description={!areaEnabled ? t('Uploads and changes are switched off for this area.') : undefined} />
    );

  const headAlerts = (
    <>
      {!areaEnabled && (
        <Alert>
          <AlertTitle>{t('Uploads and changes are switched off for this area')}</AlertTitle>
          <AlertDescription>{t('Existing files can still be downloaded.')}</AlertDescription>
        </Alert>
      )}
      {locationMiss && (
        <Alert variant="destructive">
          <AlertTitle>{t('This location was not found')}</AlertTitle>
          <AlertDescription>
            {locationMiss}
            <span className="mt-1 block text-muted-foreground">{t('The nearest folder that exists is shown.')}</span>
          </AlertDescription>
        </Alert>
      )}
    </>
  );
  const treeAreas = navigator ? areas : renderAreaPicker && area ? [area] : areas;
  const treeNavigator = useMemo<FolderTreeNavigator | undefined>(
    () =>
      navigator
        ? { ...navigator, onSelectOverview: renderOverview ? selectOverview : undefined, isOverviewActive: showOverview && !showAreaSearch }
        : undefined,
    [navigator, renderOverview, selectOverview, showOverview, showAreaSearch]
  );
  const tree = showTree && (area || treeNavigator) && (
    <FolderTree
      navigator={treeNavigator}
      areas={treeAreas}
      areaKey={areaKey}
      folders={folders}
      isLoading={foldersQuery.isLoading}
      location={location}
      onSelectArea={selectArea}
      onNavigate={navigate}
      actions={folderActions}
      writesAllowed={writesAllowed}
      showTrash={features.trash || trashOutsideArea}
      trashWithoutArea={features.trashOverview && renderOverview !== undefined}
      dragEnabled={dragEnabled}
      crossAreaDrops={features.moveAcrossAreas}
      maxFolderDepth={maxFolderDepth}
      className="h-full"
    />
  );

  // The folder bar sits in the SAME wrapper as the list: a sticky element sticks only while its parent scrolls past,
  // so a parent as tall as the bar itself (the header block) never lets it stick.
  const folderBar = (
    <div
      data-file-folder-bar=""
      className={cn(
        'flex shrink-0 flex-wrap items-center justify-between gap-3',
        // a compact manager scrolls inside its list, so nothing has to stick
        !compact && 'sticky top-[var(--nav-h)] z-(--layer-sticky) -mx-1 bg-background/95 px-1 py-1 backdrop-blur-sm'
      )}
    >
      {editingPath && !context && !inTrash ? (
        <FilePathBar
          initialPath={folderPathText(folders, currentFolderId)}
          folders={folders}
          onSubmit={goToLocation}
          onCancel={() => setEditingPath(false)}
        />
      ) : (
        <FileBreadcrumbs
          rootLabel={rootLabel}
          path={path}
          inTrash={inTrash}
          trailLabel={context ? context.label : filterActive ? searchTrailLabel : undefined}
          onNavigate={folderId => {
            clearFilters();
            navigate({ kind: 'folder', folderId });
          }}
          dropAreaKey={dragEnabled ? areaKey : undefined}
          siblingsOf={context ? undefined : parentId => siblingFolders(folders, parentId)}
          onEditPath={context || inTrash ? undefined : () => setEditingPath(true)}
          leadingCrumbs={area?.leadingCrumbs ?? undefined}
        />
      )}
      {!compact && (
        <QuotaPill usedBytes={areaData?.usedBytes} quotaBytes={areaData?.quotaBytes} isLoading={areaQuery.isLoading} note={areaData?.quotaNote} parts={areaData?.usageParts} />
      )}
    </div>
  );

  /** With the navigator the folder bar stands in the main column, below the place's header (board DS-02). */
  // one trash over every area: in the list column with an open area, as the main view without one
  const trashOverviewView = trashOverviewActive ? (
    <FileTrashOverview
      state={trashOverview}
      filter={trashFilter}
      onFilterChange={filter => setTrashFilterChoice({ openAreaKey: String(areaKey), filter })}
      onOpenOrigin={target => openResolvedLocation(target.areaKey, target.folder, target.fileId)}
      restoreEntries={entries => actions.restoreTrashEntries?.(entries) ?? Promise.resolve()}
      // per entry and area the overview offers only what the backend allows (canPurge, canEmpty); never to a partner
      purgeEntries={features.partner ? undefined : actions.purgeTrashEntries}
      emptyArea={features.partner ? undefined : actions.emptyTrash}
      writesAllowed={writesAllowed}
      partner={features.partner}
    />
  ) : null;
  const folderBarInMain = Boolean(navigator) && !compact;
  const areaHeaderSlot = renderAreaHeader && area && !compact ? renderAreaHeader({ areaKey, area: areaData }) : null;
  const areaLockSlot = renderAreaLock && area && !compact ? renderAreaLock({ areaKey, area: areaData }) : null;
  const body = (
    <div className={cn('flex flex-col gap-4 md:flex-row', pageFill && 'md:min-h-0 md:flex-1', compact && 'min-h-0 flex-1')} {...menuHandlers}>
      {tree && (
        <aside
          className={cn(
            'surface hidden shrink-0 overflow-hidden md:flex md:flex-col',
            // the navigator card (board DS-11): 272 px, the surface corner; its sticky place and height (the window
            // below the chrome, less the host's foot bar) are the rule [data-files-navigator='sticky'] of components.css
            navigator ? FILES_NAVIGATOR_COLUMN_CLASS : 'w-64 rounded-2xl'
          )}
          data-files-navigator={navigator ? (pageFill ? FILES_NAVIGATOR_PLACEMENTS.fill : FILES_NAVIGATOR_PLACEMENTS.sticky) : undefined}
        >
          {tree}
        </aside>
      )}
      {trashOverviewActive && area ? (
        <div data-file-list-region="" className="relative flex min-w-0 flex-1 flex-col">
          {trashOverviewView}
        </div>
      ) : (
      <div
        ref={fileListRegionRef}
        data-file-list-region=""
        className={cn('relative flex min-w-0 flex-1 flex-col', (areaHeaderSlot !== null || folderBarInMain || headMode) && 'gap-3', pageFill && 'md:min-h-0', compact && 'min-h-0')}
        {...uploadDropHandlers}
      >
        {headMode && (
          <FileAreaHeader
            tile={areaHeadView?.tile}
            eyebrow={areaHeadView?.eyebrow}
            title={areaHeadView?.title ?? rootLabel}
            chips={headChips}
            facts={areaHeadView?.facts}
            actions={headActions}
            areaActions={headAreaActions}
            path={headPath}
            meta={headMeta}
            collapsed={fileSearchOn && (values.sq.trim() !== '' || fileSearchRequest !== null)}
          />
        )}
        {headMode && headAlerts}
        {areaHeaderSlot}
        {!headMode && folderBarInMain && (areaLockSlot === null || areaLockSlot === undefined) && folderBar}
        {headMode && !fileSearchView && (areaLockSlot === null || areaLockSlot === undefined) && (
          <>
            {headToolbar}
            {filterChipViews.length > 0 && <FileFilterChips chips={filterChipViews} onClearAll={clearFilters} summary={filterSummary} />}
            {bulkBar && <div className="empty:hidden">{bulkBar}</div>}
          </>
        )}
        {areaLockSlot !== null && areaLockSlot !== undefined ? areaLockSlot : headMode && fileSearchView ? (
          fileSearchView
        ) : headMode && showAreaSearch && areaSearch ? (
          <FileAreaSearchResults
            options={areaSearch}
            values={{ q: values.sq, scope: values.sscope, family: values.sfamily, from: values.sfrom, to: values.sto, size: values.ssize, content: values.scontent }}
            onChange={(key, value) => setValue(AREA_SEARCH_URL_KEYS[key], value)}
            state={areaSearchState}
            onOpenHit={openAreaSearchHit}
            renderAreaIcon={renderFileAreaIcon}
          />
        ) : (
        <EntityListCard
          label={inTrash ? t('Trash', { context: 'files-label' }) : t('Files', { context: 'files-label' })}
          toolbar={headMode ? undefined : toolbar}
          isRefetching={list.isRefetching}
          // with the area head (boards DS-10/13/15): the list card is as tall as its rows, the page scrolls; the
          // tiles lie on the page ground (no card behind them)
          fill={(variant === 'page' && !headMode) || compact}
          className={
            headMode && displayMode === 'grid' && !compactList && !headListState
              ? 'overflow-visible rounded-none bg-transparent shadow-none [backdrop-filter:none] [-webkit-backdrop-filter:none]'
              : undefined
          }
        >
          {headListState ?? (compactList ? (
            <FileCompactList
              entries={entries}
              folders={folders}
              baseQuery={query}
              useFiles={adapter.useFiles}
              isLoading={list.isLoading || (foldersQuery.isLoading && !context && !inTrash)}
              isFetchingMore={list.isFetchingMore}
              hasMore={list.hasMore}
              onLoadMore={list.loadMore}
              error={list.isError ? (list.failure?.title ?? t('The files could not be loaded.')) : undefined}
              emptyMessage={!inTrash && filterActive ? t('No files match the search and filters.') : emptyMessage}
              onNestedFilesChange={onNestedFilesChange}
              selectedKeys={new Set(selection.selectedKeys)}
              onSelectionChange={changeCompactSelection}
              anchorKey={selection.anchorKey}
              onOpenFile={file => (file.isFolder ? undefined : drawer.openEdit(file.id))}
              onOpenFolder={folder => navigate({ kind: 'folder', folderId: folder.id })}
              kindLabelOf={kindLabelOf}
              renderFileMarks={file => (
                <>
                  {renderFileMarks(file)}
                  {/* without a Status column the deviating state follows the name */}
                  {!shows('status') && hasStatusMarks(file) && renderStatusMarks(file)}
                </>
              )}
              onOpenMenu={openEntryMenu}
              dragItemFor={dragEnabled ? dragItemFor : undefined}
              dropTargetOf={dragEnabled ? dropTargetOf : undefined}
              folderDraggable={dragEnabled}
              columns={visibleColumns}
              sort={inTrash ? null : sort}
              onSortChange={inTrash ? undefined : changeSort}
              sortableOrders={features.orders}
              onHeaderContextMenu={openColumnMenu}
              renderFileStatus={file => (hasStatusMarks(file) ? renderStatusMarks(file) : null)}
              uploaderOf={entry => uploaderOf(entry).full}
            />
          ) : (
          <EntityListBody
            displayMode={displayMode}
            columns={compact ? columns.filter(column => !COMPACT_HIDDEN_COLUMN_IDS.has(column.id)) : columns}
            renderCard={renderCard}
            renderGridItems={inTrash ? undefined : renderTiles}
            items={entries}
            getRowKey={entry => (entry.kind === 'folder' ? `folder-${String(entry.folder.id)}` : `file-${String(entry.file.id)}`)}
            rowAction={rowAction}
            // the checkboxes appear while something is selected (a click selects, boards DS-15 / DS-25)
            // (a compact manager in a pane keeps one click to open and its checkboxes)
            selection={inTrash || compact ? (canWriteHere ? selection : undefined) : selection.count > 0 ? selection : undefined}
            onRowClick={inTrash || compact ? undefined : onRowClick}
            rowActivation={inTrash || compact ? 'click' : 'double-click'}
            rowClassName={tableRowClassName}
            sort={tableSort}
            onSortChange={inTrash ? undefined : onTableSortChange}
            sortRequired
            onHeaderContextMenu={openColumnMenu}
            cellPaddingX={10}
            headerCellClassName={HEADER_CELL_CLASS}
            isLoading={list.isLoading || (foldersQuery.isLoading && !context && !inTrash)}
            isFetchingMore={list.isFetchingMore}
            hasMore={list.hasMore}
            onLoadMore={list.loadMore}
            emptyMessage={emptyMessage}
            noResultsMessage={t('No files match the search and filters.')}
            isSearchActive={!inTrash && filterActive}
            onClearSearch={clearFilters}
            loadingMessage={inTrash ? t('Loading the trash') : t('Loading files')}
            error={list.isError ? (list.failure?.title ?? t('The files could not be loaded.')) : undefined}
          />
          ))}
        </EntityListCard>
        )}
        {draggingFiles && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-(--layer-raised) flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-accent/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <CloudUpload className="size-10 text-primary-emphasis" />
              <p className="text-[15px] font-semibold">
                {canUploadFolders
                  ? t('Drop files or folders to upload them to %target%', { replacements: { target: uploadTarget.label } })
                  : t('Drop files to upload them to %target%', { replacements: { target: uploadTarget.label } })}
              </p>
              {typeof areaData?.maxFileSizeBytes === 'number' && (
                <p className="text-xs text-muted-foreground">{t('Up to %size% per file', { replacements: { size: formatBytes(areaData.maxFileSizeBytes) } })}</p>
              )}
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );

  const areaPickerSlot = renderAreaPicker && area && renderAreaPicker({ areas, areaKey, onSelectArea: selectArea });
  const belowHeader = (
    <div className="space-y-3">
      {areaPickerSlot && (navigator && !compact ? <div className="md:hidden">{areaPickerSlot}</div> : areaPickerSlot)}
      {!areaEnabled && (
        <Alert>
          <AlertTitle>{t('Uploads and changes are switched off for this area')}</AlertTitle>
          <AlertDescription>{t('Existing files can still be downloaded.')}</AlertDescription>
        </Alert>
      )}
      {readOnlyNotice && !canWriteHere && (
        <Alert>
          <AlertDescription>{readOnlyNotice}</AlertDescription>
        </Alert>
      )}
      {locationMiss && (
        <Alert variant="destructive">
          <AlertTitle>{t('This location was not found')}</AlertTitle>
          <AlertDescription>
            {locationMiss}
            <span className="mt-1 block text-muted-foreground">{t('The nearest folder that exists is shown.')}</span>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );

  const uploadInput = (
    <input
      ref={uploadInputRef}
      type="file"
      multiple
      className="hidden"
      tabIndex={-1}
      aria-hidden
      accept={areaData?.allowedTypes?.length ? areaData.allowedTypes.map(type => `.${type.extension}`).join(',') : undefined}
      onChange={event => {
        addPickedFiles(Array.from(event.target.files ?? []));
        event.target.value = '';
      }}
    />
  );
  // "Upload folder": the device's folder dialog (`webkitdirectory`, set on the element); the structure comes along
  const uploadFolderInput = (
    <input
      ref={uploadFolderInputRef}
      type="file"
      multiple
      className="hidden"
      tabIndex={-1}
      aria-hidden
      data-testid="file-manager-upload-folder-input"
      onChange={event => {
        const intake = readPickedFiles(event.target.files ?? []);
        event.target.value = '';
        void addIntake(intake, uploadTarget);
      }}
    />
  );
  /** The hidden pickers of the upload actions: every layout renders them once. */
  const uploadInputs = (
    <>
      {uploadInput}
      {uploadFolderInput}
    </>
  );
  const pageActions = (
    <div className="flex flex-wrap items-center gap-2">
      {headerActions}
      {!features.partner && renderAreaMaintenance?.({ areaKey, area: areaData, inTrash })}
      {renderAreaSettings && !features.partner && (
        <Button type="button" variant="outline" onClick={() => setSettingsOpen(true)}>
          <Settings2 />
          {t('Area settings')}
        </Button>
      )}
      {inTrash ? (
        features.emptyTrash && !trashOverviewActive && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void emptyTrash()}
            disabled={!canWrite || !writesAllowed || busy || trash.items.length === 0}
            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 />
            {t('Empty the trash')}
          </Button>
        )
      ) : (
        canWrite && (
          <>
            {folderActions?.onCreate && !context && !filterActive && (
              <Button
                type="button"
                variant="outline"
                onClick={() => folderActions.onCreate?.(currentFolderId)}
                disabled={!writesAllowed || folderDepth(folders, currentFolderId) >= maxFolderDepth}
              >
                <FolderPlus />
                {t('New folder')}
              </Button>
            )}
            {features.imports && !context && (
              <FileImportActions
                sources={capabilities?.imports?.sources ?? []}
                disabled={!canUploadHere}
                onOpen={setOpenImportSourceKey}
              />
            )}
            {uploadActions.map(action => renderUploadAction(action, 'page'))}
          </>
        )
      )}
      {uploadInputs}
    </div>
  );

  // ─── The search field, the overview and the search results ────────────────────────────────────────────────────────
  const areaSearchField = fileSearchOn ? (
    fileSearchView ? null : (
      <label className="flex h-9 w-full min-w-0 items-center gap-2 rounded-full border border-input bg-background px-3 text-[13px] focus-within:ring-2 focus-within:ring-ring sm:w-[460px]">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          ref={areaSearchInputRef}
          type="search"
          value={fileSearchRestField.value}
          onChange={event => fileSearchRestField.onChange(event.target.value)}
          onFocus={fileSearchRestField.onFocus}
          placeholder={fileSearchRestField.placeholder}
          aria-label={fileSearchRestField['aria-label']}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
        <kbd className="rounded border px-1.5 text-[11px] text-muted-foreground" aria-hidden>
          /
        </kbd>
      </label>
    )
  ) : areaSearch && !compact && !context ? (
      <label className="flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-background px-3 text-[13px] focus-within:ring-2 focus-within:ring-ring sm:w-72">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          ref={areaSearchInputRef}
          type="search"
          value={values.sq}
          onChange={event => setValue('sq', event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape') setValues(CLEARED_AREA_SEARCH);
          }}
          placeholder={t('Search in all places …', { context: 'file-search' })}
          aria-label={t('Search in all places', { context: 'file-search' })}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
        {values.sq === '' ? (
          <kbd className="rounded border px-1.5 text-[11px] text-muted-foreground" aria-hidden>
            /
          </kbd>
        ) : (
          <button type="button" aria-label={t('Clear the search', { context: 'file-search' })} onClick={() => setValues(CLEARED_AREA_SEARCH)} className="text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </button>
        )}
      </label>
    ) : null;
  const mainOverride = fileSearchView && !headMode ? (
    fileSearchView
  ) : showAreaSearch && areaSearch && !headMode ? (
    <FileAreaSearchResults
      options={areaSearch}
      values={{ q: values.sq, scope: values.sscope, family: values.sfamily, from: values.sfrom, to: values.sto, size: values.ssize, content: values.scontent }}
      onChange={(key, value) => setValue(AREA_SEARCH_URL_KEYS[key], value)}
      state={areaSearchState}
      onOpenHit={openAreaSearchHit}
      renderAreaIcon={renderFileAreaIcon}
    />
  ) : trashOverviewActive && !area ? (
    trashOverviewView
  ) : showOverview && renderOverview ? (
    renderOverview({ onSelectArea: selectArea })
  ) : null;
  const overrideBody = mainOverride !== null && (
    <div className={cn('flex flex-col gap-4 md:flex-row', pageFill && 'md:min-h-0 md:flex-1')} {...menuHandlers}>
      {tree && (
        <aside
          className={cn(
            'surface hidden shrink-0 overflow-hidden md:flex md:flex-col',
            // the navigator card (board DS-11): 272 px, the surface corner; its sticky place and height (the window
            // below the chrome, less the host's foot bar) are the rule [data-files-navigator='sticky'] of components.css
            navigator ? FILES_NAVIGATOR_COLUMN_CLASS : 'w-64 rounded-2xl'
          )}
          data-files-navigator={navigator ? (pageFill ? FILES_NAVIGATOR_PLACEMENTS.fill : FILES_NAVIGATOR_PLACEMENTS.sticky) : undefined}
        >
          {tree}
        </aside>
      )}
      <div className="min-w-0 flex-1 space-y-3">
        {tree && (
          <Button type="button" variant="outline" size="sm" className="h-8 text-[13px] font-bold md:hidden" onClick={() => setTreeSheetOpen(true)}>
            <FolderTreeIcon />
            {t('Places', { context: 'files-navigator' })}
          </Button>
        )}
        {mainOverride}
      </div>
    </div>
  );

  const moveFiles = moveRequest && 'files' in moveRequest ? moveRequest.files : null;
  // one folder (its menu) or the folders of a selection with files
  const moveFolders: readonly FolderView[] = moveRequest && 'folder' in moveRequest ? [moveRequest.folder] : moveRequest && 'files' in moveRequest ? (moveRequest.folders ?? []) : [];
  const moveFolder = moveRequest && 'folder' in moveRequest ? moveRequest.folder : null;
  const movesEntries = moveFolder === null && moveFolders.length > 0;
  const moveSubtree = moveFolders.length > 0 ? new Set(moveFolders.flatMap(folder => [...folderSubtreeIds(folders, folder.id)])) : null;
  const moveSubtreeHeight = moveFolders.reduce((height, folder) => Math.max(height, folderSubtreeHeight(folders, folder.id)), 0);
  const sharedFolderId = moveFiles?.every(file => sameFileId(file.folderId, moveFiles[0]?.folderId ?? null)) ? (moveFiles[0]?.folderId ?? null) : undefined;
  const useMoveTargetAreas = capabilities?.moveAcrossAreas?.useMoveTargetAreas;
  const areaPicker = useMemo<MoveDialogAreaPicker | undefined>(
    () =>
      features.moveAcrossAreas && useMoveTargetAreas && !context
        ? { currentAreaKey: areaKey, useAreas: useMoveTargetAreas, useFolders: adapter.useFolders }
        : undefined,
    [features.moveAcrossAreas, useMoveTargetAreas, context, areaKey, adapter.useFolders]
  );
  // "Copy to …" into other areas: the adapter's copy targets, else the move targets
  const useCopyTargetAreas = capabilities?.copyAcrossAreas?.useCopyTargetAreas;
  const copyAreaPicker = useMemo<MoveDialogAreaPicker | undefined>(
    () => (useCopyTargetAreas && !context ? { currentAreaKey: areaKey, useAreas: useCopyTargetAreas, useFolders: adapter.useFolders } : areaPicker),
    [useCopyTargetAreas, context, areaKey, adapter.useFolders, areaPicker]
  );
  const depthReason = t('Folders nest at most %max% levels deep.', { replacements: { max: maxFolderDepth } });

  const openImportSource = openImportSourceKey !== null ? capabilities?.imports?.sources.find(source => source.key === openImportSourceKey) : undefined;
  const openExportTarget = exportRequest !== null ? capabilities?.exports?.targets.find(target => target.key === exportRequest.targetKey) : undefined;
  const overlays = (
    <>
      {openImportSource &&
        area !== undefined &&
        openImportSource.renderDialog({
          open: true,
          onOpenChange: open => {
            if (!open) setOpenImportSourceKey(null);
          },
          areaKey,
          folderId: currentFolderId,
          folderPath: folderPathText(folders, currentFolderId),
          onImported: () => list.refetch?.(),
        })}
      {openExportTarget &&
        exportRequest &&
        exportRequest.files.length > 0 &&
        openExportTarget.renderDialog({
          open: true,
          onOpenChange: open => {
            if (!open) setExportRequest(null);
          },
          areaKey,
          files: exportRequest.files,
          onExported: () => {
            selection.clear();
            const skipped = exportRequest.skipped;
            if (skipped.length > 0) {
              notify.info(
                t('{count, plural, one {# file skipped, the target does not take it: %names%} other {# files skipped, the target does not take them: %names%}}', {
                  count: skipped.length,
                  replacements: { names: skipped.map(file => file.name).join(', ') },
                })
              );
            }
          },
        })}
      {!compact && (
      <FileDrawer
        drawer={drawer}
        adapter={adapter}
        actions={actions}
        features={features}
        listedFile={list.items.find(file => String(file.id) === drawer.editId) ?? null}
        folders={folders}
        rootLabel={rootLabel}
        inTrash={inTrash}
        canWrite={canWriteHere}
        writesAllowed={writesAllowed}
        handlers={handlers}
        linkKinds={linkKinds}
        formatEventType={formatEventType}
        loadPdfJs={loadPdfJs}
        loadCodeHighlighter={loadCodeHighlighter}
        renderMarkdown={renderMarkdown}
        workingCopyLabel={workingCopyLabel}
        workingCopyDescription={capabilities?.workingCopy?.description}
        activityTab={drawerTab}
        onActivityTabChange={setDrawerTab}
        onFileCheckFinished={() => list.refetch?.()}
        isDownloadWaiting={isFileDownloadWaiting(waitingDownloadIds, drawer.editId)}
      />
      )}
      <MoveDialog
        open={moveRequest !== null}
        onOpenChange={open => !open && setMoveRequest(null)}
        title={
          moveFolder
            ? t('Move the folder “%name%”', { replacements: { name: moveFolder.name } })
            : movesEntries
              ? t('{count, plural, one {Move # entry} other {Move # entries}}', { count: (moveFiles?.length ?? 0) + moveFolders.length })
              : moveFiles?.length === 1
              ? t('Move “%name%”', { replacements: { name: moveFiles[0]?.name ?? '' } })
              : t('{count, plural, one {Move # file} other {Move # files}}', { count: moveFiles?.length ?? 0 })
        }
        rootLabel={rootLabel}
        folders={folders}
        currentFolderId={moveFolder ? moveFolder.parentId : sharedFolderId}
        targetBlockedReason={(target, targetAreaKey, areaFolders) => {
          if (moveFolders.length === 0 || !moveSubtree) return null;
          if (targetAreaKey !== undefined && areaFolders) {
            return folderDepth(areaFolders, target) + moveSubtreeHeight > maxFolderDepth ? depthReason : null;
          }
          if (target !== null && moveSubtree.has(String(target))) return t('A folder cannot move into itself.');
          if (folderDepth(folders, target) + moveSubtreeHeight > maxFolderDepth) return depthReason;
          return null;
        }}
        writesAllowed={editable}
        areaPicker={areaPicker}
        onMove={async (target, targetAreaKey) => {
          if (targetAreaKey !== undefined && String(targetAreaKey) !== String(areaKey)) {
            setCrossAreaMove({
              itemLabel: moveFolder
                ? t('the folder “%name%”', { replacements: { name: moveFolder.name } })
                : movesEntries
                  ? t('{count, plural, one {# entry} other {# entries}}', { count: (moveFiles?.length ?? 0) + moveFolders.length })
                  : moveFiles?.length === 1
                  ? t('“%name%”', { replacements: { name: moveFiles[0]?.name ?? '' } })
                  : filesLabel(moveFiles?.length ?? 0, t),
              input: {
                fileIds: moveFiles ? moveFiles.map(file => file.id) : [],
                folderIds: moveFolders.map(folder => folder.id),
                targetAreaKey,
                folderId: target,
              },
            });
            return;
          }
          const targetName = target === null ? rootLabel : (folders.find(folder => sameFileId(folder.id, target))?.name ?? rootLabel);
          if (moveFolder) {
            await actions.patchFolder(moveFolder.id, { parentFolderId: target });
            notify.success(t('Folder moved to %target%', { replacements: { target: targetName } }));
          } else if (movesEntries) {
            const fileIds = (moveFiles ?? []).map(file => file.id);
            const folderIds = moveFolders.map(folder => folder.id);
            let result: FileEntriesResult | void = undefined;
            if (actions.moveEntries) result = await actions.moveEntries({ fileIds, folderIds, folderId: target });
            else {
              if (fileIds.length > 0) await actions.moveFiles(fileIds, target);
              for (const folderId of folderIds) await actions.patchFolder(folderId, { parentFolderId: target });
            }
            const moved = result?.doneCount ?? fileIds.length + folderIds.length - (result?.skipped?.length ?? 0);
            if (moved > 0) {
              notify.success(t('{count, plural, one {# entry moved to %target%} other {# entries moved to %target%}}', { count: moved, replacements: { target: targetName } }));
            }
            notifySkipped(result, moveFiles ?? [], moveFolders);
            selection.clear();
          } else if (moveFiles) {
            const answer = await actions.moveFiles(
              moveFiles.map(file => file.id),
              target
            );
            const result = isFileEntriesResult(answer) ? answer : undefined;
            const moved = result?.doneCount ?? moveFiles.length - (result?.skipped?.length ?? 0);
            if (moved > 0) notify.success(t('{count, plural, one {# file moved} other {# files moved}}', { count: moved }));
            notifySkipped(result, moveFiles, []);
            selection.clear();
          }
        }}
      />
      {actions.copyEntries && (
        <MoveDialog
          mode="copy"
          open={copyRequest !== null}
          onOpenChange={open => !open && setCopyRequest(null)}
          title={
            copyRequest && copyRequest.files.length + copyRequest.folders.length === 1
              ? t('Copy “%name%”', { context: 'file-copy', replacements: { name: (copyRequest.files[0]?.name ?? copyRequest.folders[0]?.name) || '' } })
              : t('{count, plural, one {Copy # entry} other {Copy # entries}}', { context: 'file-copy', count: (copyRequest?.files.length ?? 0) + (copyRequest?.folders.length ?? 0) })
          }
          rootLabel={rootLabel}
          folders={folders}
          currentFolderId={copyRequest?.files[0]?.folderId ?? copyRequest?.folders[0]?.parentId ?? null}
          targetBlockedReason={(target, targetAreaKey) => {
            // a folder is not copied into itself (in its own area)
            if (!copyRequest || copyRequest.folders.length === 0 || target === null) return null;
            if (targetAreaKey !== undefined && String(targetAreaKey) !== String(areaKey)) return null;
            const subtree = new Set(copyRequest.folders.flatMap(folder => [...folderSubtreeIds(folders, folder.id)]));
            return subtree.has(String(target)) ? t('A folder cannot be copied into itself.') : null;
          }}
          writesAllowed={editable}
          areaPicker={copyAreaPicker}
          onMove={async (target, targetAreaKey) => {
            if (!copyRequest || !actions.copyEntries) return;
            const fileIds = copyRequest.files.map(file => file.id);
            const folderIds = copyRequest.folders.map(folder => folder.id);
            const otherArea = targetAreaKey !== undefined && String(targetAreaKey) !== String(areaKey) ? targetAreaKey : undefined;
            const result = await actions.copyEntries({ fileIds, folderIds, folderId: target, ...(otherArea !== undefined ? { targetAreaKey: otherArea } : {}) });
            const copied = result?.doneCount ?? fileIds.length + folderIds.length - (result?.skipped?.length ?? 0);
            if (copied > 0) notify.success(t('{count, plural, one {# entry copied} other {# entries copied}}', { context: 'file-copy', count: copied }));
            notifySkipped(result, copyRequest.files, copyRequest.folders);
            if (otherArea === undefined) list.refetch?.();
            selection.clear();
          }}
        />
      )}
      {previewMove && moveItems && features.moveAcrossAreas && (
        <MoveAcrossAreasDialog
          request={crossAreaMove}
          onClose={() => setCrossAreaMove(null)}
          previewMove={previewMove}
          moveItems={moveItems}
          writesAllowed={editable}
          linkKinds={linkKinds}
          onMoved={(result, preview) => {
            const filesPhrase = filesLabel(result.movedFiles, t);
            const moved =
              result.movedFolders > 0
                ? t('%files% and %folders%', {
                    replacements: { files: filesPhrase, folders: t('{count, plural, one {# folder} other {# folders}}', { count: result.movedFolders }) },
                  })
                : filesPhrase;
            const target = preview.targetAreaName ?? t('the other area');
            const removedLinks = result.removedLinks ?? 0;
            notify.success(
              removedLinks > 0
                ? t('%moved% moved to %target% — %links% removed', {
                    replacements: { moved, target, links: t('{count, plural, one {# link} other {# links}}', { count: removedLinks }) },
                  })
                : t('%moved% moved to %target%', { replacements: { moved, target } })
            );
            selection.clear();
            const movedFolderIds = crossAreaMove?.input.folderIds ?? [];
            const movedFileIds = new Set((crossAreaMove?.input.fileIds ?? []).map(String));
            if (drawer.editId && movedFileIds.has(drawer.editId)) drawer.close();
            const leftFolder = movedFolderIds.some(folderId => currentFolderId !== null && folderSubtreeIds(folders, folderId).has(String(currentFolderId)));
            if (leftFolder) navigate({ kind: 'folder', folderId: null });
          }}
        />
      )}
      {linksCapability && features.editLinks && (
        <LinkTargetsDialog
          open={linkRequest !== null}
          onOpenChange={open => !open && setLinkRequest(null)}
          files={linkRequest ?? []}
          areaKey={areaKey}
          links={linksCapability}
          actions={actions}
          writesAllowed={editable}
          onSaved={count => {
            notify.success(t('{count, plural, one {Links saved} other {Links saved for # files}}', { count }));
            selection.clear();
          }}
        />
      )}
      <FileNameDialog
        file={fileToRename}
        onOpenChange={open => !open && setFileToRename(null)}
        writesAllowed={writesAllowed}
        onSubmit={async name => {
          if (fileToRename === null) return;
          await actions.patchFile(fileToRename.id, { name });
          notify.success(t('File renamed'));
        }}
      />
      <FolderNameDialog
        open={folderDialog !== null}
        onOpenChange={open => !open && setFolderDialog(null)}
        mode={folderDialog?.mode ?? 'create'}
        initialName={folderDialog?.mode === 'rename' ? folderDialog.folder.name : ''}
        parentLabel={
          folderDialog?.mode === 'create'
            ? t('in %name%', {
                replacements: {
                  name: folderDialog.parentId === null ? rootLabel : (folders.find(folder => sameFileId(folder.id, folderDialog.parentId))?.name ?? rootLabel),
                },
              })
            : t('Files in the folder keep their links.')
        }
        writesAllowed={editable}
        onSubmit={async name => {
          if (!folderDialog) return;
          if (folderDialog.mode === 'create') {
            const created = await actions.createFolder({ areaKey, parentFolderId: folderDialog.parentId, name });
            notify.success(t('Folder “%name%” created', { replacements: { name: created.name } }));
          } else {
            await actions.patchFolder(folderDialog.folder.id, { name });
            notify.success(t('Folder renamed'));
          }
        }}
      />
      <Sheet open={treeSheetOpen} onOpenChange={setTreeSheetOpen}>
        <SheetContent side="left" className="w-72 bg-card p-0">
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle className="text-base">{t('Folders')}</SheetTitle>
          </SheetHeader>
          {tree}
        </SheetContent>
      </Sheet>
      <UploadTray queue={uploads} scansUploads={features.malwareScan} currentFileOf={currentUploadedFileOf} />
      <UploadConflictDialog
        conflicts={conflictQuestion?.conflicts ?? null}
        onAnswered={decisions => {
          conflictQuestion?.answer(decisions);
          setConflictQuestion(null);
        }}
      />
      <FileMenuAtPoint anchor={menu?.anchor ?? null} onClose={closeMenu} label={menu ? menuLabel(menu.target) : ''}>
        {menu && renderMenuItems(menu.target)}
      </FileMenuAtPoint>
      <FileColumnMenuAtPoint
        anchor={columnMenuAnchor}
        onClose={() => setColumnMenuAnchor(null)}
        columns={fileListColumnOrderOf(columnView)}
        visible={visibleColumns}
        onChange={chooseColumns}
      />
      {renderAreaSettings && !features.partner && area && renderAreaSettings({ open: settingsOpen, onClose: () => setSettingsOpen(false), areaKey, area: areaData })}
    </>
  );

  if (compact) {
    const openFileId = drawer.editId ?? null;
    return (
      <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
        <div data-slot="file-manager" data-variant="compact" className="flex min-h-0 flex-1 flex-col gap-3">
          {openFileId !== null ? (
            <FileViewer
              adapter={adapter}
              fileId={openFileId}
              leading={
                <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Back to the folder')} title={t('Back to the folder')} onClick={() => drawer.close()}>
                  <ArrowLeft />
                </Button>
              }
              canWrite={canWriteHere && !inTrash}
              writesAllowed={writesAllowed}
              onTextSaved={() => list.refetch?.()}
              onTextCopySaved={() => list.refetch?.()}
              loadPdfJs={loadPdfJs}
              loadCodeHighlighter={loadCodeHighlighter}
              renderMarkdown={renderMarkdown}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                {folderBar}
                {pageActions}
              </div>
              {belowHeader}
              {body}
            </>
          )}
          {overlays}
        </div>
      </FileDndProvider>
    );
  }

  if (overrideBody) {
    if (variant === 'embedded') {
      return (
        <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {areaSearchField}
              {headerActions}
            </div>
            {overrideBody}
            {overlays}
          </div>
        </FileDndProvider>
      );
    }
    return (
      <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
        <PageFrame
          fill={fill}
          title={title ?? t('Files', { context: 'files-label' })}
          description={description}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {areaSearchField}
              {headerActions}
            </div>
          }
        >
          {overrideBody}
        </PageFrame>
        {overlays}
      </FileDndProvider>
    );
  }

  if (headMode) {
    // no page title: the area's head is the heading (board DS-10); the frame keeps the page inset and `fill`
    const areaPickerBelowMd = areaPickerSlot && <div className="md:hidden">{areaPickerSlot}</div>;
    return (
      <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
        {variant === 'embedded' ? (
          <div data-slot="file-manager" className="flex flex-col gap-3">
            {areaPickerBelowMd}
            {body}
            {uploadInputs}
          </div>
        ) : (
          <div
            data-page-frame=""
            data-page-fill={pageFill ? '' : undefined}
            data-slot="file-manager"
            className={cn('flex flex-col', pageFill && 'md:h-[calc(100dvh_-_var(--nav-h))] md:min-h-[520px]')}
          >
            <div className={cn('flex flex-col gap-3', pageFill && 'md:min-h-0 md:flex-1', PAGE_INSET_CLASS)}>
              {areaPickerBelowMd}
              {body}
              {uploadInputs}
            </div>
          </div>
        )}
        {overlays}
      </FileDndProvider>
    );
  }

  if (variant === 'embedded') {
    return (
      <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">{belowHeader}</div>
            {areaSearchField}
            {pageActions}
          </div>
          <div className="flex flex-col gap-3">
            {!folderBarInMain && folderBar}
            {body}
          </div>
          {overlays}
        </div>
      </FileDndProvider>
    );
  }

  return (
    <FileDndProvider enabled={dragEnabled} canDrop={canDrop} onDrop={onDrop}>
      <PageFrame
        fill={fill}
        title={title ?? t('Files', { context: 'files-label' })}
        description={description}
        actions={
          areaSearchField ? (
            <div className="flex flex-wrap items-center gap-2">
              {areaSearchField}
              {pageActions}
            </div>
          ) : (
            pageActions
          )
        }
        belowHeader={belowHeader}
      >
        <div className={cn('flex flex-col gap-3', fill && 'md:min-h-0 md:flex-1')}>
          {!folderBarInMain && folderBar}
          {body}
        </div>
      </PageFrame>
      {overlays}
    </FileDndProvider>
  );
};
