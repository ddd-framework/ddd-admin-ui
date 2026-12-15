// The downloads that wait for the adapter (`FileDownloadOptions.onWaiting`: a connected drive's file whose malware
// check still runs), by file: the drawer disables its Download with a spinner while its file is among them. Pure.
import type { FileItemId } from './fileView.ts';

/** The key of a file among the waiting downloads. */
export const fileDownloadWaitingKeyOf = (fileId: FileItemId): string => String(fileId);

/** The waiting downloads with `fileId` added (`waiting`) or removed; the same set when nothing changes. */
export const fileDownloadWaitingIdsWith = (waitingIds: ReadonlySet<string>, fileId: FileItemId, waiting: boolean): ReadonlySet<string> => {
  const key = fileDownloadWaitingKeyOf(fileId);
  if (waitingIds.has(key) === waiting) return waitingIds;
  const next = new Set(waitingIds);
  if (waiting) next.add(key);
  else next.delete(key);
  return next;
};

/** Whether the download of `fileId` waits. */
export const isFileDownloadWaiting = (waitingIds: ReadonlySet<string>, fileId: FileItemId | null | undefined): boolean =>
  fileId !== null && fileId !== undefined && waitingIds.has(fileDownloadWaitingKeyOf(fileId));
