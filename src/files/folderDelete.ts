// The folder delete dialog: how much a folder holds and the sentence that says what the delete takes with it. Pure:
// `FileManager` draws it, the tests call it directly.
import type { TranslateFn } from '../i18n/store.ts';
import type { FolderContentCount } from './fileManagerAdapter.ts';
import { type FileItemId, type FolderView, folderSubtreeIds } from './fileView.ts';

/** What the dialog knows about a folder's content: `fileCount` is `null` when it is not known. */
export interface FolderDeleteContent {
  fileCount: number | null;
  folderCount: number;
}

/**
 * Runs one folder delete (count, confirm, delete) at a time: a second delete while one runs is ignored, so a double
 * click never counts twice or opens a second confirm. `gate` is a ref the caller keeps (`useRef(false)`). Returns
 * whether `task` ran.
 */
export const runFolderDeleteExclusively = async (gate: { current: boolean }, task: () => Promise<void>): Promise<boolean> => {
  if (gate.current) return false;
  gate.current = true;
  try {
    await task();
    return true;
  } finally {
    gate.current = false;
  }
};

/** How long the dialog waits for the adapter's `countFolderContents` before it counts from the folder tree. */
export const FOLDER_CONTENT_COUNT_TIMEOUT_MS = 4000;

/**
 * Files directly in one folder as the tree knows them: `fileCount`, else `entryCount` less the folders directly inside;
 * `null` when the backend sends neither (a missing count is never read as 0).
 */
const directFileCountOf = (folder: FolderView, folders: readonly FolderView[]): number | null => {
  if (typeof folder.fileCount === 'number') return folder.fileCount;
  if (typeof folder.entryCount !== 'number') return null;
  const childFolders = folders.filter(candidate => candidate.parentId !== null && String(candidate.parentId) === String(folder.id)).length;
  return folder.entryCount >= childFolders ? folder.entryCount - childFolders : null;
};

/** The folder's content counted from the flat folder tree: every folder below it, and its files when every count is known. */
export const folderDeleteContentFromTree = (folders: readonly FolderView[], folderId: FileItemId): FolderDeleteContent => {
  const subtree = folderSubtreeIds(folders, folderId);
  let fileCount: number | null = 0;
  for (const folder of folders) {
    if (!subtree.has(String(folder.id))) continue;
    const direct = directFileCountOf(folder, folders);
    fileCount = direct === null || fileCount === null ? null : fileCount + direct;
  }
  if (!folders.some(folder => String(folder.id) === String(folderId))) fileCount = null;
  return { fileCount, folderCount: subtree.size - 1 };
};

/**
 * The content the dialog names: the adapter's count when it answers in time with numbers, else the tree's. A failure or
 * a timeout of the adapter never blocks the delete.
 */
export const resolveFolderDeleteContent = async (
  fromTree: FolderDeleteContent,
  countFolderContents: (() => Promise<FolderContentCount>) | undefined,
  timeoutMs: number = FOLDER_CONTENT_COUNT_TIMEOUT_MS
): Promise<FolderDeleteContent> => {
  if (!countFolderContents) return fromTree;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const counted = await Promise.race([
      countFolderContents(),
      new Promise<null>(resolve => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
    if (counted && Number.isFinite(counted.fileCount) && Number.isFinite(counted.folderCount)) {
      return { fileCount: Math.max(0, counted.fileCount), folderCount: Math.max(0, counted.folderCount) };
    }
    return fromTree;
  } catch {
    return fromTree;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
};

const filesPhraseOf = (count: number, t: TranslateFn) => t('{count, plural, one {# file} other {# files}}', { count });
const subfoldersPhraseOf = (count: number, t: TranslateFn) => t('{count, plural, one {# subfolder} other {# subfolders}}', { count });

/**
 * The dialog's sentence. With a trash the files move there and the folders are removed; an unknown file count names no
 * number ("the files in this folder"), never a false "0 files". Without a trash everything is deleted for good.
 */
export const folderDeleteDescription = (content: FolderDeleteContent, hasTrash: boolean, t: TranslateFn): string => {
  if (!hasTrash) return t('The folder and everything in it are deleted. This cannot be undone.');
  const { fileCount, folderCount } = content;
  if (fileCount === null) {
    return folderCount > 0
      ? t('The files in this folder and its %folders% move to the trash; the folders are removed.', {
          replacements: { folders: subfoldersPhraseOf(folderCount, t) },
        })
      : t('The files in this folder move to the trash; the folder is removed.');
  }
  if (fileCount === 0) {
    return folderCount > 0
      ? t('The folder and its %folders% are removed; they hold no files.', { replacements: { folders: subfoldersPhraseOf(folderCount, t) } })
      : t('The empty folder is removed.');
  }
  return folderCount > 0
    ? t('Its %files% and those of %folders% move to the trash; the folders are removed.', {
        replacements: { files: filesPhraseOf(fileCount, t), folders: subfoldersPhraseOf(folderCount, t) },
      })
    : t('{count, plural, one {Its # file moves to the trash; the folder is removed.} other {Its # files move to the trash; the folder is removed.}}', {
        count: fileCount,
      });
};
