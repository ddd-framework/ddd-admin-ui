import type { FileEntriesResult } from './fileManagerAdapter.ts';

/**
 * An adapter's answer to a write that may name skipped entries (`moveFiles`, `trashFiles`, `restoreFiles`,
 * `purgeFiles`, `emptyTrash` answer `unknown`): a `FileEntriesResult` when it has a `skipped` list or a `doneCount`.
 */
export const isFileEntriesResult = (value: unknown): value is FileEntriesResult => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { skipped?: unknown; doneCount?: unknown };
  return Array.isArray(candidate.skipped) || typeof candidate.doneCount === 'number';
};
