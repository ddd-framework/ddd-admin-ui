// Sorting, type filters, columns and remembered choices of the file manager's lists (grid, table, compact list).
// Pure: no React, no storage access; `useFileListPreferences` (React) reads and writes them.
import { m } from '../i18n/store.ts';
import { FILE_FAMILIES, type FileFamily, type FolderView } from './fileView.ts';

/** What a file list may be sorted by. The backend sorts (every page in order); folders always come first. */
export const FILE_LIST_ORDERS = ['name', 'created', 'updated', 'size', 'kind', 'extension', 'status', 'uploader'] as const;
export type FileListOrderKey = (typeof FILE_LIST_ORDERS)[number];
export type FileSortDirection = 'asc' | 'desc';

export interface FileListSort {
  orderBy: FileListOrderKey;
  direction: FileSortDirection;
}

export const isFileListOrder = (value: string): value is FileListOrderKey => (FILE_LIST_ORDERS as readonly string[]).includes(value);

/** The direction of a first click on a column, as the Finder does: names and kinds A–Z, dates and sizes newest / largest first. */
export const defaultFileSortDirectionOf = (orderBy: FileListOrderKey): FileSortDirection =>
  orderBy === 'created' || orderBy === 'updated' || orderBy === 'size' ? 'desc' : 'asc';

/** `name:asc`. */
export const formatFileListSort = (sort: FileListSort): string => `${sort.orderBy}:${sort.direction}`;

/**
 * The sort of a URL or stored value: `name:desc`, or a bare key (`created`, the format before columns sorted) with its
 * default direction. An order the list does not offer, or garbage, is `null`.
 */
export const parseFileListSort = (value: string | null | undefined, allowed: readonly FileListOrderKey[] = FILE_LIST_ORDERS): FileListSort | null => {
  const text = (value ?? '').trim();
  if (text === '') return null;
  const [key = '', direction] = text.split(':');
  if (!isFileListOrder(key) || !allowed.includes(key)) return null;
  if (direction === undefined) return { orderBy: key, direction: defaultFileSortDirectionOf(key) };
  return direction === 'asc' || direction === 'desc' ? { orderBy: key, direction } : null;
};

/** A click on a column header: the same column reverses, another one starts with its default direction. */
export const nextFileListSort = (current: FileListSort, orderBy: FileListOrderKey): FileListSort =>
  current.orderBy === orderBy
    ? { orderBy, direction: current.direction === 'asc' ? 'desc' : 'asc' }
    : { orderBy, direction: defaultFileSortDirectionOf(orderBy) };

/**
 * The type filter's choices: the families a person tells apart. `FOLDER` keeps folders in the list (a type filter
 * without it lists files only, the backend's `families` returns no folders).
 */
export const FILE_TYPE_FILTERS = ['FOLDER', 'PDF', 'DOCUMENT', 'SPREADSHEET', 'PRESENTATION', 'IMAGE', 'VIDEO', 'AUDIO', 'TEXT', 'CODE', 'ARCHIVE', 'OTHER'] as const;
export type FileTypeFilter = (typeof FILE_TYPE_FILTERS)[number];

/** The families of a type filter choice: images take SVG graphics along (`VECTOR`). */
export const familiesOfTypeFilter = (filter: FileTypeFilter): readonly FileFamily[] =>
  filter === 'FOLDER' ? [] : filter === 'IMAGE' ? ['IMAGE', 'VECTOR'] : FILE_FAMILIES.some(family => family === filter) ? [filter as FileFamily] : [];

/**
 * The type menu's numbers (board DS-16) from a backend's count per family and its folder count: a choice counts the
 * files of its families (images take SVG graphics along), `FOLDER` the folders; a family the answer leaves out counts 0,
 * an unknown folder count leaves `FOLDER` without a number.
 */
export const fileTypeCountsOf = (
  familyCounts: readonly { family: string; count: number }[],
  folderCount?: number | null
): Partial<Record<FileTypeFilter, number>> => {
  const counts: Partial<Record<FileTypeFilter, number>> = {};
  for (const filter of FILE_TYPE_FILTERS) {
    if (filter === 'FOLDER') {
      if (typeof folderCount === 'number') counts.FOLDER = folderCount;
      continue;
    }
    const families: readonly string[] = familiesOfTypeFilter(filter);
    counts[filter] = familyCounts.reduce((sum, entry) => (families.includes(entry.family) ? sum + entry.count : sum), 0);
  }
  return counts;
};

const isTypeFilter = (value: string): value is FileTypeFilter => (FILE_TYPE_FILTERS as readonly string[]).includes(value);

/** `PDF,IMAGE` of the URL → the choices (unknown ones dropped, each once, in the list's order). */
export const parseFileTypeFilters = (value: string | null | undefined): FileTypeFilter[] => {
  const chosen = new Set((value ?? '').split(',').map(part => part.trim().toUpperCase()).filter(isTypeFilter));
  return FILE_TYPE_FILTERS.filter(filter => chosen.has(filter));
};

export const formatFileTypeFilters = (filters: readonly FileTypeFilter[]): string => FILE_TYPE_FILTERS.filter(filter => filters.includes(filter)).join(',');

/** The request's part of a type filter: the families, and whether folders stay (no choice: everything). */
export const fileTypeFilterRequestOf = (filters: readonly FileTypeFilter[]): { families?: FileFamily[]; foldersOnly: boolean; withFolders: boolean } => {
  if (filters.length === 0) return { foldersOnly: false, withFolders: true };
  const families = [...new Set(filters.flatMap(familiesOfTypeFilter))];
  return { families: families.length > 0 ? families : undefined, foldersOnly: families.length === 0, withFolders: filters.includes('FOLDER') };
};

/** The columns of the table and the compact list; `name` is always shown. */
export const FILE_LIST_COLUMNS = ['name', 'size', 'updated', 'created', 'kind', 'extension', 'status', 'uploader'] as const;
export type FileListColumn = (typeof FILE_LIST_COLUMNS)[number];

const isColumn = (value: unknown): value is FileListColumn => typeof value === 'string' && (FILE_LIST_COLUMNS as readonly string[]).includes(value);

/** The views a person can pick. */
export type FileListView = 'grid' | 'table' | 'compact';
const isView = (value: unknown): value is FileListView => value === 'grid' || value === 'table' || value === 'compact';

/** What one view remembers: its last sort and its columns (absent = the view's defaults). */
export interface FileListViewPreferences {
  sort?: FileListSort;
  columns?: FileListColumn[];
}

/** The remembered choices of one file manager: the view picked last and per view its sort and columns. */
export interface FileListPreferences {
  view?: FileListView;
  views: Partial<Record<FileListView, FileListViewPreferences>>;
}

export const EMPTY_FILE_LIST_PREFERENCES: FileListPreferences = { views: {} };

/** The stored text → preferences; anything unreadable is dropped piece by piece (never throws). */
export const parseFileListPreferences = (text: string | null | undefined): FileListPreferences => {
  if (!text) return EMPTY_FILE_LIST_PREFERENCES;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return EMPTY_FILE_LIST_PREFERENCES;
  }
  if (typeof raw !== 'object' || raw === null) return EMPTY_FILE_LIST_PREFERENCES;
  const record = raw as Record<string, unknown>;
  const views: FileListPreferences['views'] = {};
  const rawViews = typeof record.views === 'object' && record.views !== null ? (record.views as Record<string, unknown>) : {};
  for (const [view, value] of Object.entries(rawViews)) {
    if (!isView(view) || typeof value !== 'object' || value === null) continue;
    const entry = value as Record<string, unknown>;
    const sort = typeof entry.sort === 'string' ? parseFileListSort(entry.sort) : null;
    const columns = Array.isArray(entry.columns) ? entry.columns.filter(isColumn) : null;
    views[view] = { ...(sort ? { sort } : {}), ...(columns ? { columns: [...new Set(['name' as const, ...columns])] } : {}) };
  }
  return { ...(isView(record.view) ? { view: record.view } : {}), views };
};

/** Preferences → the stored text (`null` when nothing is remembered). */
export const formatFileListPreferences = (preferences: FileListPreferences): string | null => {
  const views: Record<string, { sort?: string; columns?: FileListColumn[] }> = {};
  for (const [view, entry] of Object.entries(preferences.views)) {
    if (!entry || (!entry.sort && !entry.columns)) continue;
    views[view] = { ...(entry.sort ? { sort: formatFileListSort(entry.sort) } : {}), ...(entry.columns ? { columns: entry.columns } : {}) };
  }
  if (!preferences.view && Object.keys(views).length === 0) return null;
  return JSON.stringify({ ...(preferences.view ? { view: preferences.view } : {}), views });
};

/** The columns a view shows: the remembered ones, else its defaults (`name` always, in `order`: default the list's). */
export const visibleFileListColumnsOf = (
  remembered: readonly FileListColumn[] | undefined,
  defaults: readonly FileListColumn[],
  order: readonly FileListColumn[] = FILE_LIST_COLUMNS
): FileListColumn[] => {
  const chosen = new Set<FileListColumn>(['name', ...(remembered ?? defaults)]);
  return order.filter(column => chosen.has(column));
};

/** The column order of the compact list (board RB DS-14: Name, Changed, Size, Kind, then the optional ones). */
export const COMPACT_FILE_LIST_COLUMN_ORDER: readonly FileListColumn[] = ['name', 'updated', 'size', 'kind', 'extension', 'status', 'uploader', 'created'];

/**
 * The columns a view shows until the person picks (owner 2026-12-03, boards RB DS-14 / DS-15): the table Name, Size,
 * Changed, Kind, Extension, Status, Uploaded by (Created on request); the compact list Name, Changed, Size, Kind.
 */
export const DEFAULT_FILE_LIST_COLUMNS: Readonly<Record<'table' | 'compact', readonly FileListColumn[]>> = {
  table: ['name', 'size', 'updated', 'kind', 'extension', 'status', 'uploader'],
  compact: ['name', 'updated', 'size', 'kind'],
};

/** The order a view lists its columns in (the table the list's order, the compact list its own). */
export const fileListColumnOrderOf = (view: 'table' | 'compact'): readonly FileListColumn[] =>
  view === 'compact' ? COMPACT_FILE_LIST_COLUMN_ORDER : FILE_LIST_COLUMNS;

/** The header of each column (an `m()` key with its context: translate with `t(label, { context })`). */
export const FILE_LIST_COLUMN_LABELS: Readonly<Record<FileListColumn, { label: string; context?: string }>> = {
  name: { label: m('Name', { context: 'file-name' }), context: 'file-name' },
  size: { label: m('Size', { context: 'file-size' }), context: 'file-size' },
  updated: { label: m('Changed', { context: 'file-date' }), context: 'file-date' },
  created: { label: m('Created', { context: 'file-date' }), context: 'file-date' },
  kind: { label: m('Kind', { context: 'file-kind' }), context: 'file-kind' },
  extension: { label: m('Extension', { context: 'file-extension' }), context: 'file-extension' },
  status: { label: m('Status', { context: 'file-status' }), context: 'file-status' },
  uploader: { label: m('Uploaded by') },
};

/** The sort key of a column (the same names). */
export const fileListOrderOfColumn = (column: FileListColumn): FileListOrderKey => column;

/** The column a sort key sorts (the same names). */
export const sortableFileListColumns: readonly FileListColumn[] = FILE_LIST_COLUMNS;

/**
 * Natural, case- and accent-insensitive name order ("File 2" before "File 10"), for lists the client sorts itself
 * (the folders of the tree; the backend sorts the files).
 */
export const compareFileNames = (left: string, right: string): number =>
  left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });

/**
 * Folders in a list's sort (they always come before the files, which the backend sorts): by name, by their dates,
 * by size as their entry count; kind, extension, status and uploader leave folders by name. The direction applies to
 * the key, ties go by name A–Z.
 */
export const sortFoldersForList = <T extends Pick<FolderView, 'name' | 'createdAt' | 'updatedAt' | 'entryCount' | 'fileCount'>>(
  folders: readonly T[],
  sort: FileListSort | null | undefined
): T[] => {
  const byName = (left: T, right: T) => compareFileNames(left.name, right.name);
  const orderBy = sort?.orderBy ?? 'name';
  const sign = sort?.direction === 'desc' ? -1 : 1;
  const keyOf = (folder: T): number | null => {
    if (orderBy === 'created') return folder.createdAt ? Date.parse(folder.createdAt) : null;
    if (orderBy === 'updated') return (folder.updatedAt ?? folder.createdAt) ? Date.parse(folder.updatedAt ?? folder.createdAt ?? '') : null;
    if (orderBy === 'size') return folder.entryCount ?? folder.fileCount ?? null;
    return null;
  };
  return [...folders].sort((left, right) => {
    if (orderBy === 'name') return sign * byName(left, right);
    const leftKey = keyOf(left);
    const rightKey = keyOf(right);
    if (leftKey === rightKey || (leftKey === null && rightKey === null)) return byName(left, right);
    // folders without the value go last in either direction
    if (leftKey === null) return 1;
    if (rightKey === null) return -1;
    return sign * (leftKey - rightKey) || byName(left, right);
  });
};
