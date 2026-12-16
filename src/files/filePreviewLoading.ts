// What the preview box shows while its link is not there yet (`FilePreview`): the waiting box (`FilePreviewWaiting`:
// the file's icon, a turning spinner, a line) while the adapter waits (`onWaiting`), while the server converts a
// rendition (`pending`) and once the first request has been out longer than `FILE_PREVIEW_SLOW_REQUEST_MS`; before
// that a Skeleton, so a fast preview does not flash a spinner.

/** After this long without an answer to the first request the box shows the waiting box instead of the Skeleton. */
export const FILE_PREVIEW_SLOW_REQUEST_MS = 1000;

/** The facts of the preview's link the box decides on (`usePreviewUrl`'s state). */
export interface FilePreviewLoadingFacts {
  url: string | null;
  error: string | null;
  pending: boolean;
  failed: boolean;
  /** The adapter waits for the link and asks again by itself (`FileDownloadOptions.onWaiting`). */
  waiting?: boolean;
  /** The first request is still out after `FILE_PREVIEW_SLOW_REQUEST_MS`. */
  slow?: boolean;
}

/**
 * `waiting`: the waiting box; `skeleton`: the Skeleton of the first moment; null: something else is shown (the
 * preview, a refusal, an error).
 */
export type FilePreviewLoadingBox = 'waiting' | 'skeleton' | null;

export const filePreviewLoadingBoxOf = (facts: FilePreviewLoadingFacts): FilePreviewLoadingBox => {
  if (facts.failed) return null;
  if (facts.waiting || facts.pending) return 'waiting';
  if (facts.error || facts.url) return null;
  return facts.slow ? 'waiting' : 'skeleton';
};

/**
 * The state once the first request of `key` has been out for `FILE_PREVIEW_SLOW_REQUEST_MS`: marked slow while it
 * still has no answer; an answered state (a link, an error, pending, failed, waiting) is kept as it is.
 */
export const filePreviewStateWhenSlow = <State extends FilePreviewLoadingFacts & { key: string }>(current: State, key: string, empty: State): State => {
  if (current.key !== key) return { ...empty, key, slow: true };
  if (current.url || current.error || current.pending || current.failed || current.waiting || current.slow) return current;
  return { ...current, slow: true };
};
