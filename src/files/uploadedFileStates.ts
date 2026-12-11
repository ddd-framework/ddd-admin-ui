// The scan state the upload tray shows for a finished upload: it follows the file as the list shows it (the same data as
// the file's row and its scan badge, refreshed by the adapter's list polling), not the answer of the upload request.
import { type FileView, isFileBeingChecked, newestVersionStateOf } from './fileView.ts';

/** The check of an uploaded file: still running, released, refused (type or malware), or the check could not finish. */
export type UploadedFileScanState = 'checking' | 'released' | 'blocked' | 'failed';

/** The views of uploaded files, keyed by the file id as text (ids compare as text). */
export type UploadedFileViews = ReadonlyMap<string, FileView>;

export const NO_UPLOADED_FILE_VIEWS: UploadedFileViews = new Map();

/**
 * The scan state of an uploaded file. An upload that became a new version is judged by that version
 * (`newestVersionStatus` / `hasPendingVersion`): the file's current version stays released while the new one is checked.
 * Only `CLEAN` and `SKIPPED` read as released; a state the package does not know reads as still being checked.
 */
export const uploadedFileScanStateOf = (
  file: Pick<FileView, 'scanStatus' | 'hasPendingVersion' | 'newestVersionStatus'>
): UploadedFileScanState => {
  if (isFileBeingChecked(file)) return 'checking';
  switch (newestVersionStateOf(file)) {
    case 'blocked':
    case 'infected':
      return 'blocked';
    case 'failed':
      return 'failed';
    default:
      break;
  }
  switch (file.scanStatus) {
    case 'INFECTED':
    case 'BLOCKED':
      return 'blocked';
    case 'FAILED':
      return 'failed';
    case 'CLEAN':
    case 'SKIPPED':
      return 'released';
    default:
      // a state this version does not know is never called released
      return 'checking';
  }
};

const isSameScanState = (left: FileView, right: FileView): boolean =>
  left.scanStatus === right.scanStatus &&
  left.hasPendingVersion === right.hasPendingVersion &&
  left.newestVersionStatus === right.newestVersionStatus;

/**
 * Takes the listed views of the uploaded files (`uploadedFileIds`) into `previous`: a file the list shows replaces its
 * earlier view, a file the list does not show (another folder) keeps the last one seen, a file no longer uploaded is
 * dropped. Answers `previous` itself when nothing changed.
 */
export const mergeUploadedFileViews = (
  previous: UploadedFileViews,
  uploadedFileIds: readonly string[],
  listedFiles: readonly FileView[] | undefined
): UploadedFileViews => {
  const uploaded = new Set(uploadedFileIds);
  let changed = [...previous.keys()].some(fileId => !uploaded.has(fileId));
  const next = new Map([...previous].filter(([fileId]) => uploaded.has(fileId)));
  for (const file of listedFiles ?? []) {
    const fileId = String(file.id);
    if (!uploaded.has(fileId)) continue;
    const known = next.get(fileId);
    if (known && isSameScanState(known, file)) continue;
    next.set(fileId, file);
    changed = true;
  }
  return changed ? next : previous;
};
