import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  compareFileNames,
  fileTypeCountsOf,
  fileTypeFilterRequestOf,
  formatFileListPreferences,
  formatFileTypeFilters,
  nextFileListSort,
  parseFileListPreferences,
  parseFileListSort,
  parseFileTypeFilters,
  sortFoldersForList,
  visibleFileListColumnsOf,
} from './fileListPreferences.ts';

describe('file list sort', () => {
  it('reads key:direction and the older bare key with its default direction', () => {
    assert.deepEqual(parseFileListSort('size:asc'), { orderBy: 'size', direction: 'asc' });
    assert.deepEqual(parseFileListSort('created'), { orderBy: 'created', direction: 'desc' });
    assert.deepEqual(parseFileListSort('name'), { orderBy: 'name', direction: 'asc' });
    assert.equal(parseFileListSort('kind:up'), null);
    assert.equal(parseFileListSort('uploader:asc', ['name', 'size']), null, 'an order the list does not offer');
    assert.equal(parseFileListSort(''), null);
  });

  it('reverses on the same column, starts another one with its default direction', () => {
    assert.deepEqual(nextFileListSort({ orderBy: 'name', direction: 'asc' }, 'name'), { orderBy: 'name', direction: 'desc' });
    assert.deepEqual(nextFileListSort({ orderBy: 'name', direction: 'desc' }, 'updated'), { orderBy: 'updated', direction: 'desc' });
    assert.deepEqual(nextFileListSort({ orderBy: 'size', direction: 'desc' }, 'kind'), { orderBy: 'kind', direction: 'asc' });
  });

  it('orders names naturally, without regard to case and accents', () => {
    const names = ['Datei 10', 'datei 2', 'Äpfel', 'Apfel 1'].sort(compareFileNames);
    assert.deepEqual(names, ['Äpfel', 'Apfel 1', 'datei 2', 'Datei 10']);
  });

  it('sorts folders by name, dates or entry count, ties by name, unknown values last', () => {
    const folders = [
      { name: 'b', createdAt: '2026-01-02', updatedAt: null, entryCount: 3 },
      { name: 'a', createdAt: '2026-01-01', updatedAt: '2026-03-01', entryCount: 12 },
      { name: 'c', createdAt: null, updatedAt: null, entryCount: null },
    ];
    assert.deepEqual(sortFoldersForList(folders, { orderBy: 'name', direction: 'desc' }).map(folder => folder.name), ['c', 'b', 'a']);
    assert.deepEqual(sortFoldersForList(folders, { orderBy: 'size', direction: 'desc' }).map(folder => folder.name), ['a', 'b', 'c']);
    assert.deepEqual(sortFoldersForList(folders, { orderBy: 'updated', direction: 'asc' }).map(folder => folder.name), ['b', 'a', 'c']);
    assert.deepEqual(sortFoldersForList(folders, { orderBy: 'kind', direction: 'desc' }).map(folder => folder.name), ['a', 'b', 'c']);
  });
});

describe('file type filter', () => {
  it('reads the URL list, drops unknown choices, keeps the list order', () => {
    assert.deepEqual(parseFileTypeFilters('image,pdf,nope,PDF'), ['PDF', 'IMAGE']);
    assert.equal(formatFileTypeFilters(['IMAGE', 'FOLDER']), 'FOLDER,IMAGE');
  });

  it('turns choices into families: images with SVG, folders kept only when chosen', () => {
    assert.deepEqual(fileTypeFilterRequestOf([]), { foldersOnly: false, withFolders: true });
    assert.deepEqual(fileTypeFilterRequestOf(['PDF', 'IMAGE']), { families: ['PDF', 'IMAGE', 'VECTOR'], foldersOnly: false, withFolders: false });
    assert.deepEqual(fileTypeFilterRequestOf(['FOLDER']), { families: undefined, foldersOnly: true, withFolders: true });
  });
});

describe('file list preferences', () => {
  it('round-trips view, sort and columns and drops what it cannot read', () => {
    const text = formatFileListPreferences({ view: 'compact', views: { compact: { sort: { orderBy: 'size', direction: 'desc' }, columns: ['name', 'size', 'extension'] } } });
    assert.deepEqual(parseFileListPreferences(text), { view: 'compact', views: { compact: { sort: { orderBy: 'size', direction: 'desc' }, columns: ['name', 'size', 'extension'] } } });
    assert.deepEqual(parseFileListPreferences('{"view":"list","views":{"table":{"sort":"bad","columns":["size","nope"]}}}'), { views: { table: { columns: ['name', 'size'] } } });
    assert.deepEqual(parseFileListPreferences('not json'), { views: {} });
    assert.equal(formatFileListPreferences({ views: {} }), null);
  });

  it('shows the remembered columns, else the defaults, always with the name', () => {
    assert.deepEqual(visibleFileListColumnsOf(['extension', 'size'], ['size', 'updated', 'kind']), ['name', 'size', 'extension']);
    assert.deepEqual(visibleFileListColumnsOf(undefined, ['kind', 'size', 'updated']), ['name', 'size', 'updated', 'kind']);
  });
});

describe('fileTypeCountsOf', () => {
  it('counts each choice from the families (images with SVG), folders from the folder count, missing families as 0', () => {
    const counts = fileTypeCountsOf(
      [
        { family: 'PDF', count: 3 },
        { family: 'DOCUMENT', count: 5 },
        { family: 'IMAGE', count: 2 },
        { family: 'VECTOR', count: 1 },
        { family: 'CODE', count: 0 },
      ],
      4
    );
    assert.equal(counts.FOLDER, 4);
    assert.equal(counts.PDF, 3);
    assert.equal(counts.DOCUMENT, 5);
    assert.equal(counts.IMAGE, 3);
    assert.equal(counts.CODE, 0);
    assert.equal(counts.VIDEO, 0);
    assert.equal(fileTypeCountsOf([], null).FOLDER, undefined);
  });
});
