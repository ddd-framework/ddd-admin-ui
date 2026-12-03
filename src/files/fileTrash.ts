// The trash over every area (capability `trash.useTrashOverview`): what an entry and an area are, the filter, which
// areas "Empty" reaches, where a restore puts an entry and the link to its original place. Pure: `FileTrashOverview`
// draws it, the tests call it directly.
import type { FileAreaKey, FileFamily, FileItemId } from './fileView.ts';

/** One entry of the trash: a file or folder trashed on its own, or an older version of a live file. */
export interface FileTrashEntryView {
  /** Unique in the list (`file-12`, `version-901`). */
  key: string;
  kind: 'file' | 'folder' | 'version';
  /** The node's id, or the version's. */
  id: FileItemId;
  /** The file itself, or the file a version belongs to. */
  fileId: FileItemId;
  areaKey: FileAreaKey;
  areaName: string;
  /** The name, or the file's name for a version. */
  name: string;
  extension?: string | null;
  family?: FileFamily | null;
  sizeBytes?: number | null;
  /** A version: its number and when it was written. */
  versionNumber?: number | null;
  versionCreatedAt?: string | null;
  /** The folder it was in (`null` = the area's root or unknown). */
  originFolderId?: FileItemId | null;
  /** The original folder's path in its area (`` = the root); a version: its file's path. */
  originPath: string;
  /** The original folder is gone: a restore puts the entry into the area's root. */
  isOriginFolderGone: boolean;
  deletedAt?: string | null;
  /** Who trashed it (staff appears under the host's name for a partner). */
  deletedBy?: string | null;
  /** When it is deleted for good. */
  purgeAfter?: string | null;
  canRestore: boolean;
  canPurge: boolean;
}

/** One area of the trash: its count and what the reader may do there. */
export interface FileTrashAreaView {
  areaKey: FileAreaKey;
  name: string;
  /** The navigator's group (Worlds, Personal areas …). */
  group?: string | null;
  entryCount: number;
  /** The area holds more in its trash than the list shows. */
  isCut: boolean;
  canRestore: boolean;
  /** Delete for good and "Empty" (the manage right; never a partner). */
  canEmpty: boolean;
  retentionDays: number;
}

export interface FileTrashOverviewState {
  entries: readonly FileTrashEntryView[];
  areas: readonly FileTrashAreaView[];
  /** Versions can be in the trash (the backend trashes single versions). */
  includesVersions: boolean;
  isLoading: boolean;
  isRefetching?: boolean;
  /** Why the trash could not be loaded. */
  error?: string | null;
  /** More entries than listed (paged by the backend): `loadMore` asks for the next page. */
  hasMore?: boolean;
  isFetchingMore?: boolean;
  loadMore?: () => void;
}

/** How many entries the areas of the filter hold (all of them, also those not loaded yet). */
export const trashEntryCountOf = (areas: readonly FileTrashAreaView[], filter: FileTrashAreaFilter): number =>
  areas.filter(area => filter === null || String(area.areaKey) === String(filter)).reduce((sum, area) => sum + area.entryCount, 0);

/** The area filter: one area, or every area (`null`). */
export type FileTrashAreaFilter = FileAreaKey | null;

/** The filter a trash opened from an area starts with: that area; opened without one, every area. */
export const initialTrashAreaFilterOf = (openAreaKey: FileAreaKey | null | undefined): FileTrashAreaFilter =>
  openAreaKey === null || openAreaKey === undefined || String(openAreaKey) === '' ? null : openAreaKey;

export const trashEntriesOfFilter = (entries: readonly FileTrashEntryView[], filter: FileTrashAreaFilter): FileTrashEntryView[] =>
  filter === null ? [...entries] : entries.filter(entry => String(entry.areaKey) === String(filter));

/**
 * The areas "Empty trash" reaches with the filter: the filtered area when the reader may empty it, with every area
 * the ones the reader may empty and that hold something; `left` = areas with entries the reader may not empty.
 */
export const trashAreasToEmptyOf = (
  areas: readonly FileTrashAreaView[],
  filter: FileTrashAreaFilter
): { emptied: FileTrashAreaView[]; left: FileTrashAreaView[] } => {
  const inScope = areas.filter(area => (filter === null || String(area.areaKey) === String(filter)) && area.entryCount > 0);
  return { emptied: inScope.filter(area => area.canEmpty), left: inScope.filter(area => !area.canEmpty) };
};

/** The folder parameter of an entry's original place (`/Reports/2026`, `` = the root) and the file to open there. */
export const trashOriginTargetOf = (entry: FileTrashEntryView): { areaKey: FileAreaKey; folder: string; fileId: FileItemId | null } => {
  if (entry.kind === 'version') {
    const slash = entry.originPath.lastIndexOf('/');
    const folderPath = slash > 0 ? entry.originPath.slice(0, slash) : '';
    return { areaKey: entry.areaKey, folder: folderPath === '' ? '' : `/${folderPath}`, fileId: entry.fileId };
  }
  if (entry.isOriginFolderGone || entry.originPath === '') return { areaKey: entry.areaKey, folder: '', fileId: null };
  return { areaKey: entry.areaKey, folder: `/${entry.originPath}`, fileId: null };
};

/** Whether the original place can be opened: a live folder (or the root), or a version's file. */
export const isTrashOriginOpenable = (entry: FileTrashEntryView): boolean => entry.kind === 'version' || !entry.isOriginFolderGone;

/** The original folder's path as shown (`Reports/2026`; `` for the root or a folder that is gone). */
export const trashOriginPathOf = (entry: FileTrashEntryView): string => (entry.kind !== 'version' && entry.isOriginFolderGone ? '' : entry.originPath);

/** Where restoring an entry puts it when that is not where it was: the area's root (its folder is gone). */
export const trashRestoreGoesToRoot = (entry: FileTrashEntryView): boolean => entry.kind !== 'version' && entry.isOriginFolderGone;

/** The entries grouped by area, in list order (an adapter restores and purges per area). */
export const trashEntriesByArea = (entries: readonly FileTrashEntryView[]): Map<string, FileTrashEntryView[]> => {
  const byArea = new Map<string, FileTrashEntryView[]>();
  for (const entry of entries) {
    const key = String(entry.areaKey);
    const group = byArea.get(key);
    if (group) group.push(entry);
    else byArea.set(key, [entry]);
  }
  return byArea;
};
