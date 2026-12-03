'use client';

import { useCallback, useState } from 'react';

import { buildStorageKey, readStored, writeStored } from '../logic/browser/storage.ts';
import { useHydrated } from '../logic/react/useHydrated.ts';
import {
  EMPTY_FILE_LIST_PREFERENCES,
  type FileListColumn,
  type FileListPreferences,
  type FileListSort,
  type FileListView,
  formatFileListPreferences,
  parseFileListPreferences,
} from './fileListPreferences.ts';

export interface FileListPreferencesState {
  /** The remembered choices (empty before hydration and without storage). */
  preferences: FileListPreferences;
  /** The person picked a view: it becomes the default of the next visit. */
  rememberView: (view: FileListView) => void;
  /** The person sorted a view: its next visit starts sorted so. */
  rememberSort: (view: FileListView, sort: FileListSort) => void;
  /** The person chose a view's columns (`null` = back to the defaults). */
  rememberColumns: (view: FileListView, columns: readonly FileListColumn[] | null) => void;
}

/** The key the file manager remembers its choices under when the host names none. */
export const DEFAULT_FILE_LIST_PREFERENCES_KEY = buildStorageKey('ddd-admin-ui', 'file-manager', 'files');

/**
 * The file manager's remembered view, sort and columns per view, in `localStorage` under `storageKey` (a host builds
 * it with its `AdminUiProvider storageKey('file-manager', <id>)`). Read after hydration, so a server render matches; a
 * storage that is missing or refuses keeps the choices for this visit only. `null` remembers nothing.
 */
export const useFileListPreferences = (storageKey: string | null): FileListPreferencesState => {
  const hydrated = useHydrated();
  // the choices of this visit, over the stored ones (a refused write still holds)
  const [changed, setChanged] = useState<FileListPreferences | null>(null);
  const stored = hydrated && storageKey !== null ? parseFileListPreferences(readStored('local', storageKey)) : EMPTY_FILE_LIST_PREFERENCES;
  const preferences = changed ?? stored;

  const update = useCallback(
    (change: (previous: FileListPreferences) => FileListPreferences) => {
      const base = changed ?? (storageKey !== null ? parseFileListPreferences(readStored('local', storageKey)) : EMPTY_FILE_LIST_PREFERENCES);
      const next = change(base);
      setChanged(next);
      if (storageKey !== null) writeStored('local', storageKey, formatFileListPreferences(next));
    },
    [changed, storageKey]
  );

  const rememberView = useCallback((view: FileListView) => update(previous => ({ ...previous, view })), [update]);
  const rememberSort = useCallback(
    (view: FileListView, sort: FileListSort) => update(previous => ({ ...previous, views: { ...previous.views, [view]: { ...previous.views[view], sort } } })),
    [update]
  );
  const rememberColumns = useCallback(
    (view: FileListView, columns: readonly FileListColumn[] | null) =>
      update(previous => {
        const entry = { ...previous.views[view] };
        if (columns === null) delete entry.columns;
        else entry.columns = [...columns];
        return { ...previous, views: { ...previous.views, [view]: entry } };
      }),
    [update]
  );
  return { preferences, rememberView, rememberSort, rememberColumns };
};
