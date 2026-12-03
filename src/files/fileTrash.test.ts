import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  type FileTrashAreaView,
  type FileTrashEntryView,
  initialTrashAreaFilterOf,
  isTrashOriginOpenable,
  trashAreasToEmptyOf,
  trashEntriesByArea,
  trashEntriesOfFilter,
  trashEntryCountOf,
  trashOriginPathOf,
  trashOriginTargetOf,
  trashRestoreGoesToRoot,
} from './fileTrash.ts';

const entry = (overrides: Partial<FileTrashEntryView>): FileTrashEntryView => ({
  key: 'file-1',
  kind: 'file',
  id: 1,
  fileId: 1,
  areaKey: 7,
  areaName: 'Bibliothek',
  name: 'plan.pdf',
  originPath: 'Reports/2026',
  isOriginFolderGone: false,
  canRestore: true,
  canPurge: true,
  ...overrides,
});

const area = (areaKey: number, name: string, entryCount: number, canEmpty: boolean): FileTrashAreaView => ({
  areaKey,
  name,
  entryCount,
  isCut: false,
  canRestore: true,
  canEmpty,
  retentionDays: 30,
});

describe('trash over every area', () => {
  it('starts with the open area, or every area without one', () => {
    assert.equal(initialTrashAreaFilterOf(7), 7);
    assert.equal(initialTrashAreaFilterOf(''), null);
    assert.equal(initialTrashAreaFilterOf(undefined), null);
  });

  it('filters by area and groups entries per area in list order', () => {
    const entries = [entry({ key: 'a', areaKey: 7 }), entry({ key: 'b', areaKey: 8 }), entry({ key: 'c', areaKey: '7' })];
    assert.deepEqual(
      trashEntriesOfFilter(entries, 7).map(item => item.key),
      ['a', 'c']
    );
    assert.equal(trashEntriesOfFilter(entries, null).length, 3);
    assert.deepEqual(
      [...trashEntriesByArea(entries).entries()].map(([key, group]) => [key, group.map(item => item.key)]),
      [
        ['7', ['a', 'c']],
        ['8', ['b']],
      ]
    );
  });

  it('empties only the areas the reader may empty and names the others', () => {
    const areas = [area(1, 'Team', 3, true), area(2, 'Partner', 2, false), area(3, 'Leer', 0, true)];
    const everyArea = trashAreasToEmptyOf(areas, null);
    assert.deepEqual(
      everyArea.emptied.map(item => item.name),
      ['Team']
    );
    assert.deepEqual(
      everyArea.left.map(item => item.name),
      ['Partner']
    );
    assert.deepEqual(trashAreasToEmptyOf(areas, 2).emptied, []);
    assert.equal(trashEntryCountOf(areas, null), 5, 'every area, also entries not loaded yet');
    assert.equal(trashEntryCountOf(areas, 2), 2);
  });

  it('opens the original folder, the root when it is gone, and a version at its file', () => {
    assert.deepEqual(trashOriginTargetOf(entry({})), { areaKey: 7, folder: '/Reports/2026', fileId: null });
    const gone = entry({ isOriginFolderGone: true, originPath: '' });
    assert.deepEqual(trashOriginTargetOf(gone), { areaKey: 7, folder: '', fileId: null });
    assert.equal(isTrashOriginOpenable(gone), false);
    assert.equal(trashRestoreGoesToRoot(gone), true);
    assert.equal(trashOriginPathOf(gone), '');
    const version = entry({ kind: 'version', id: 901, fileId: 31, originPath: 'Reports/plan.pdf' });
    assert.deepEqual(trashOriginTargetOf(version), { areaKey: 7, folder: '/Reports', fileId: 31 });
    assert.equal(trashRestoreGoesToRoot(version), false, 'a version goes back to its file');
    assert.deepEqual(trashOriginTargetOf(entry({ kind: 'version', fileId: 31, originPath: 'plan.pdf' })), { areaKey: 7, folder: '', fileId: 31 });
  });
});
