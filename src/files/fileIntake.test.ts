import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  type FileIntakeTransfer,
  intakeFilesByFolder,
  intakeFolderDepth,
  intakeFolderPaths,
  intakeTopFolderNames,
  isPasteOfFiles,
  readPickedFiles,
  readTransferredFiles,
  transferCarriesFiles,
} from './fileIntake.ts';

/** A file entry of a drop (the browser's `FileSystemFileEntry`). */
const fileEntry = (file: File) => ({ isFile: true, isDirectory: false, name: file.name, file: (resolve: (file: File) => void) => resolve(file) });

/** A directory entry of a drop; `readEntries` hands the children over in batches of two, then an empty batch. */
const directoryEntry = (name: string, children: readonly unknown[]) => ({
  isFile: false,
  isDirectory: true,
  name,
  createReader: () => {
    let offset = 0;
    return {
      readEntries: (resolve: (entries: unknown[]) => void) => {
        const batch = children.slice(offset, offset + 2);
        offset += batch.length;
        resolve([...batch]);
      },
    };
  },
});

/** A drop or paste item: with an entry (a drop) or without (a paste). */
const item = (file: File | null, entry: unknown = null) =>
  ({ kind: 'file', type: file?.type ?? '', getAsFile: () => file, webkitGetAsEntry: () => entry }) as unknown as DataTransferItem;

const transfer = (items: DataTransferItem[], types: string[] = ['Files']): FileIntakeTransfer => ({ types, items, files: [] });

const text = (name: string, content = 'x') => new File([content], name, { type: 'text/plain' });

describe('fileIntake', () => {
  it('tells a transfer of files from one of text', () => {
    assert.equal(transferCarriesFiles({ types: ['Files', 'text/plain'] }), true);
    assert.equal(transferCarriesFiles({ types: ['text/plain'] }), false);
    assert.equal(transferCarriesFiles(null), false);
  });

  it('takes a paste as files, but a copy out of an office program or a web page as its text', () => {
    const clipboard = (types: string[], plainText = '') => ({ types, getData: (format: string) => (format === 'text/plain' ? plainText : '') });
    assert.equal(isPasteOfFiles(clipboard(['Files'])), true);
    assert.equal(isPasteOfFiles(clipboard(['text/plain', 'Files'], 'photo.jpg')), true);
    assert.equal(isPasteOfFiles(clipboard(['text/plain', 'text/html', 'text/rtf', 'Files'], 'Q1\t1200')), false);
    assert.equal(isPasteOfFiles(clipboard(['text/html', 'Files'], '')), true);
    assert.equal(isPasteOfFiles(clipboard(['text/plain'], 'hello')), false);
    assert.equal(isPasteOfFiles(null), false);
  });

  it('reads several pasted files (no entries) as files handed over themselves', async () => {
    const intake = await readTransferredFiles(transfer([item(text('a.txt')), item(new File(['p'], 'shot.png', { type: 'image/png' }))]));
    assert.deepEqual(
      intake.files.map(({ file, folderPath }) => [file.name, folderPath]),
      [['a.txt', []], ['shot.png', []]]
    );
    assert.deepEqual(intake.unreadableNames, []);
  });

  it('reads a dropped folder with its subfolders, in name order, without system files', async () => {
    const tree = directoryEntry('Photos', [
      fileEntry(text('b.jpg')),
      fileEntry(text('.DS_Store')),
      directoryEntry('2024', [fileEntry(text('c.jpg')), fileEntry(text('a.jpg')), fileEntry(text('._a.jpg'))]),
    ]);
    const intake = await readTransferredFiles(transfer([item(null, tree), item(text('loose.txt'), fileEntry(text('loose.txt')))]));
    assert.deepEqual(
      intake.files.map(({ file, folderPath }) => `${folderPath.join('/')}|${file.name}`),
      ['Photos/2024|a.jpg', 'Photos/2024|c.jpg', 'Photos|b.jpg', '|loose.txt']
    );
    assert.deepEqual(intakeFolderPaths(intake.files), [['Photos'], ['Photos', '2024']]);
    assert.equal(intakeFolderDepth(intake.files), 2);
    assert.deepEqual(intakeTopFolderNames(intake.files), ['Photos']);
    assert.deepEqual([...intakeFilesByFolder(intake.files).keys()], ['Photos/2024', 'Photos', '']);
  });

  it('reports a pasted folder (a name without readable content) instead of uploading an empty file', async () => {
    const pastedFolder = new File([], 'Photos');
    Object.defineProperty(pastedFolder, 'slice', { value: () => ({ arrayBuffer: () => Promise.reject(new Error('NotReadableError')) }) });
    const intake = await readTransferredFiles(transfer([item(pastedFolder), item(text('a.txt'))]));
    assert.deepEqual(intake.unreadableNames, ['Photos']);
    assert.deepEqual(intake.files.map(({ file }) => file.name), ['a.txt']);
  });

  it('probes every file without a type, whatever its size: a folder of any size is reported, a real file stays', async () => {
    const unreadable = (name: string, size: number) => {
      const file = new File([], name);
      Object.defineProperty(file, 'size', { value: size });
      Object.defineProperty(file, 'slice', { value: () => ({ arrayBuffer: () => Promise.reject(new Error('NotReadableError')) }) });
      return file;
    };
    const intake = await readTransferredFiles(
      transfer([item(unreadable('Photos', 160)), item(unreadable('Scans', 4096)), item(new File(['some bytes'], 'Makefile')), item(new File(['x'.repeat(4096)], 'blob'))])
    );
    assert.deepEqual(intake.unreadableNames, ['Photos', 'Scans']);
    assert.deepEqual(intake.files.map(({ file }) => file.name), ['Makefile', 'blob']);
  });

  it('keeps an empty file that can be read', async () => {
    const intake = await readTransferredFiles(transfer([item(new File([], 'empty'))]));
    assert.deepEqual(intake.files.map(({ file }) => file.name), ['empty']);
  });

  it('stops at the limit and says so', async () => {
    const tree = directoryEntry('Many', [fileEntry(text('1')), fileEntry(text('2')), fileEntry(text('3'))]);
    const intake = await readTransferredFiles(transfer([item(null, tree)]), { maxFiles: 2 });
    assert.equal(intake.files.length, 2);
    assert.equal(intake.truncated, true);
  });

  it('is not cut by a system file after the limit', async () => {
    const tree = directoryEntry('Few', [fileEntry(text('1')), fileEntry(text('2')), fileEntry(text('.DS_Store')), fileEntry(text('._2'))]);
    const intake = await readTransferredFiles(transfer([item(null, tree), item(new File(['x'], 'Thumbs.db'))]), { maxFiles: 2 });
    assert.equal(intake.files.length, 2);
    assert.equal(intake.truncated, false);
    const picked = readPickedFiles([text('1'), text('2'), text('desktop.ini')], { maxFiles: 2 });
    assert.equal(picked.truncated, false);
  });

  it('falls back to the files list when the transfer has no items', async () => {
    const intake = await readTransferredFiles({ types: ['Files'], items: null, files: [text('a.txt')] });
    assert.deepEqual(intake.files.map(({ file }) => file.name), ['a.txt']);
  });

  it('reads a picked folder by the relative paths of its files', () => {
    const withPath = (name: string, path: string) => {
      const file = text(name);
      Object.defineProperty(file, 'webkitRelativePath', { value: path });
      return file;
    };
    const intake = readPickedFiles([withPath('a.jpg', 'Photos/a.jpg'), withPath('b.jpg', 'Photos/2024/b.jpg'), withPath('.DS_Store', 'Photos/.DS_Store'), text('plain.txt')]);
    assert.deepEqual(
      intake.files.map(({ file, folderPath }) => `${folderPath.join('/')}|${file.name}`),
      ['Photos|a.jpg', 'Photos/2024|b.jpg', '|plain.txt']
    );
  });
});
