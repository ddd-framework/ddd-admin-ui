import { type FileFamily, type FileView, isFileReleased } from './fileView.ts';

/** A file the picker lets the reader pick: a released file (no trashed folder) the host accepts (absent = every one). */
export const isFilePickable = (file: FileView, accept?: (file: FileView) => boolean): boolean =>
  !file.isFolder && isFileReleased(file.scanStatus) && (accept?.(file) ?? true);

/** Accepts pictures: the family `IMAGE` (a vector file is no picture the reader can use as one). */
export const acceptsImageFiles = (file: FileView): boolean => file.family === 'IMAGE' && file.extension.toLowerCase() !== 'svg';

/** A type policy of a target (a store files are copied into): what it takes, as its server checks it. */
export interface FileTypePolicy {
  /** The families it takes; absent = any. */
  families?: readonly FileFamily[];
  /** The extensions it takes (lower case, without the dot); absent = any of the families. */
  extensions?: readonly string[];
  /** The largest file it takes; absent = no limit. A file without a known size passes (the server decides). */
  maxBytes?: number;
}

/**
 * An `accepts` rule of a policy (`FileExportTarget.accepts`, `FilePicker accept`): a file (never a folder) of one of
 * its families and extensions, within its size. The host fills the policy from its server's rule.
 */
export const acceptsFilesOfPolicy =
  (policy: FileTypePolicy) =>
  (file: FileView): boolean => {
    if (file.isFolder) return false;
    if (policy.families && !policy.families.includes(file.family)) return false;
    if (policy.extensions && !policy.extensions.includes(file.extension.toLowerCase())) return false;
    return policy.maxBytes === undefined || file.hasNoSize === true || file.sizeBytes <= policy.maxBytes;
  };
