// Files a person hands to the page — dropped, pasted or picked — with the folders they came in. One reader for every
// place that takes files (the file manager, a chat input): a dropped folder is read with all its subfolders, a folder
// picked with "Upload folder" keeps its structure, pasted files arrive like dropped ones.
//
// What the browser allows: a drop hands over folders as directory entries (`webkitGetAsEntry`, every current browser);
// a paste hands over files (screenshots, copied pictures, files copied in the file manager), but a copied folder
// arrives at most as a name without content. Such a name is reported (`unreadableNames`), never uploaded as an empty
// file. A picker with `webkitdirectory` names every file's path (`webkitRelativePath`).

/** One file and the folders it sits in, relative to what was handed over (`[]` = the file was handed over itself). */
export interface IntakeFile {
  file: File;
  folderPath: readonly string[];
}

/** What was handed over, read. */
export interface FileIntake {
  files: readonly IntakeFile[];
  /** Handed over but not readable: a pasted folder (the browser gives its name only), a file the browser cannot read. */
  unreadableNames: readonly string[];
  /** More files than the limit: the rest was left out. */
  truncated: boolean;
}

/** Files one intake reads at most: a folder dropped by mistake (a whole disk) stops here. */
export const FILE_INTAKE_MAX_FILES = 1000;

/** Files the operating system writes into folders on its own: they are never part of what a person hands over. */
export const FILE_INTAKE_IGNORED_NAMES: ReadonlySet<string> = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini', '.localized']);

export interface FileIntakeOptions {
  /** Default `FILE_INTAKE_MAX_FILES`. */
  maxFiles?: number;
}

/** The part of a `DataTransfer` the reader uses (a drop's `dataTransfer`, a paste's `clipboardData`). */
export interface FileIntakeTransfer {
  readonly types: readonly string[] | DOMStringList;
  readonly items?: DataTransferItemList | readonly DataTransferItem[] | null;
  readonly files?: FileList | readonly File[] | null;
}

/** The transfer carries files from outside the page (a drag or a paste of files, not of text alone). */
export const transferCarriesFiles = (transfer: Pick<FileIntakeTransfer, 'types'> | null | undefined): boolean =>
  transfer !== null && transfer !== undefined && Array.from(transfer.types).includes('Files');

/**
 * A paste hands over files, not text: it carries files, and it is not a copy out of an office program or a web page —
 * those hand over their text together with a picture of it (a range of a spreadsheet, a paragraph of a document); the
 * text is what was meant then. Takes the paste's `clipboardData`.
 */
export const isPasteOfFiles = (clipboard: (Pick<FileIntakeTransfer, 'types'> & { getData: (format: string) => string }) | null | undefined): boolean => {
  if (!clipboard || !transferCarriesFiles(clipboard)) return false;
  const types = Array.from(clipboard.types);
  const carriesRichText = types.includes('text/html') || types.includes('text/rtf');
  return !(carriesRichText && clipboard.getData('text/plain').trim() !== '');
};

/** An item the browser handed over: its entry (a drop), or the plain file when it has none (a paste). */
interface HandedOverItem {
  entry: FileSystemEntry | null;
  file: File | null;
}

/** A system file of the folder (`.DS_Store`, …) or an AppleDouble companion (`._name`). */
const isIgnoredName = (name: string): boolean => FILE_INTAKE_IGNORED_NAMES.has(name) || name.startsWith('._');

/** Reads the items of the transfer RIGHT AWAY: a drop's items are gone once its event handler returned. */
const handedOverItemsOf = (transfer: FileIntakeTransfer): HandedOverItem[] => {
  const items = Array.from(transfer.items ?? []).filter(item => item.kind === 'file');
  if (items.length > 0) {
    return items.map(item => ({ entry: typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null, file: item.getAsFile() }));
  }
  return Array.from(transfer.files ?? []).map(file => ({ entry: null, file }));
};

const fileOfEntry = (entry: FileSystemFileEntry): Promise<File> => new Promise<File>((resolve, reject) => entry.file(resolve, reject));

const readEntryBatch = (reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> =>
  new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));

/** All entries of a directory: `readEntries` hands them over in batches until an empty one. */
const childEntriesOf = async (directory: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> => {
  const reader = directory.createReader();
  const entries: FileSystemEntry[] = [];
  for (let batch = await readEntryBatch(reader); batch.length > 0; batch = await readEntryBatch(reader)) entries.push(...batch);
  return entries;
};

/**
 * A file without a type may be a folder the browser handed over without its content (a pasted folder): reading its
 * first byte fails then. Its size tells nothing (a folder reports what the file system says, on APFS any number), so
 * every file without a type is probed; a file with a type is a file.
 */
const isReadable = async (file: File): Promise<boolean> => {
  if (file.type !== '') return true;
  try {
    await file.slice(0, 1).arrayBuffer();
    return true;
  } catch {
    return false;
  }
};

/** Collects what one intake reads, up to the limit. */
class FileIntakeCollector {
  readonly files: IntakeFile[] = [];
  readonly unreadableNames: string[] = [];
  truncated = false;
  protected readonly maxFiles: number;

  constructor(maxFiles: number) {
    this.maxFiles = maxFiles;
  }

  /** A file after the limit cuts the intake; a system file never counts, before or after the limit. */
  add(file: File, folderPath: readonly string[]): void {
    if (isIgnoredName(file.name)) return;
    if (this.files.length >= this.maxFiles) {
      this.truncated = true;
      return;
    }
    this.files.push({ file, folderPath });
  }

  async addEntry(entry: FileSystemEntry, folderPath: readonly string[]): Promise<void> {
    if (!entry.isDirectory && isIgnoredName(entry.name)) return;
    if (this.files.length >= this.maxFiles) {
      this.truncated = true;
      return;
    }
    if (entry.isDirectory) {
      const children = await childEntriesOf(entry as FileSystemDirectoryEntry);
      children.sort((first, second) => first.name.localeCompare(second.name));
      for (const child of children) await this.addEntry(child, [...folderPath, entry.name]);
      return;
    }
    try {
      this.add(await fileOfEntry(entry as FileSystemFileEntry), folderPath);
    } catch {
      this.unreadableNames.push(entry.name);
    }
  }

  async addPlainFile(file: File): Promise<void> {
    if (isIgnoredName(file.name)) return;
    if (await isReadable(file)) this.add(file, []);
    else this.unreadableNames.push(file.name);
  }

  result(): FileIntake {
    return { files: this.files, unreadableNames: this.unreadableNames, truncated: this.truncated };
  }
}

/**
 * Reads the files of a drop or a paste, folders with all their subfolders. Call it inside the event handler (it reads
 * the transfer's items before its first wait) and `preventDefault()` there.
 */
export const readTransferredFiles = async (transfer: FileIntakeTransfer, options: FileIntakeOptions = {}): Promise<FileIntake> => {
  const handedOver = handedOverItemsOf(transfer);
  const collector = new FileIntakeCollector(options.maxFiles ?? FILE_INTAKE_MAX_FILES);
  for (const { entry, file } of handedOver) {
    if (entry !== null) await collector.addEntry(entry, []);
    else if (file !== null) await collector.addPlainFile(file);
  }
  return collector.result();
};

/** The files of a file input: with `webkitdirectory`, each file's folders come from its `webkitRelativePath`. */
export const readPickedFiles = (picked: FileList | readonly File[], options: FileIntakeOptions = {}): FileIntake => {
  const collector = new FileIntakeCollector(options.maxFiles ?? FILE_INTAKE_MAX_FILES);
  for (const file of Array.from(picked)) {
    const pathSegments = (file.webkitRelativePath ?? '').split('/').filter(segment => segment !== '');
    collector.add(file, pathSegments.slice(0, -1));
  }
  return collector.result();
};

/** The folder path as one key (`Photos/2024`); `''` = handed over itself. */
export const intakeFolderKey = (folderPath: readonly string[]): string => folderPath.join('/');

/** Every folder the files need, parents before their children (`Photos` before `Photos/2024`). */
export const intakeFolderPaths = (files: readonly IntakeFile[]): string[][] => {
  const byKey = new Map<string, string[]>();
  for (const { folderPath } of files) {
    for (let depth = 1; depth <= folderPath.length; depth += 1) {
      const path = folderPath.slice(0, depth);
      byKey.set(intakeFolderKey(path), path);
    }
  }
  return [...byKey.values()].sort((first, second) => first.length - second.length || intakeFolderKey(first).localeCompare(intakeFolderKey(second)));
};

/** The files grouped by their folder (key `intakeFolderKey`), in the order they came. */
export const intakeFilesByFolder = (files: readonly IntakeFile[]): Map<string, File[]> => {
  const groups = new Map<string, File[]>();
  for (const { file, folderPath } of files) {
    const key = intakeFolderKey(folderPath);
    groups.set(key, [...(groups.get(key) ?? []), file]);
  }
  return groups;
};

/** How many folders deep the intake goes (0 = files only). */
export const intakeFolderDepth = (files: readonly IntakeFile[]): number => files.reduce((depth, { folderPath }) => Math.max(depth, folderPath.length), 0);

/** The names of the folders handed over themselves (`Photos` of `Photos/2024/a.jpg`). */
export const intakeTopFolderNames = (files: readonly IntakeFile[]): string[] => [
  ...new Set(files.filter(({ folderPath }) => folderPath.length > 0).map(({ folderPath }) => folderPath[0] as string)),
];
