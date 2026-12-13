import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  addFileSearchOpened,
  addFileSearchRecent,
  EMPTY_FILE_SEARCH_VALUES,
  type FileSearchHitView,
  fileSearchKeyActionOf,
  fileSearchLocationOf,
  fileSearchPassagesOf,
  fileSearchPeriodRangeOf,
  fileSearchPlaceOfScopeKind,
  fileSearchPlacesOf,
  fileSearchReasonOf,
  fileSearchRequestOf,
  fileSearchTextSegmentsOf,
  isFileSearchGridPreferred,
  isFileSearchOpenKey,
  isFileSearchQuestion,
  moveFileSearchActive,
  readFileSearchOpened,
  readFileSearchRecents,
  stableFileSearchOrderOf,
  widenFileSearchPlace,
  writeFileSearchList,
} from './fileSearchModel.ts';
import type { FileFamily } from './fileView.ts';

const hit = (id: number, overrides: Partial<FileSearchHitView> = {}, family: FileFamily = 'PDF'): FileSearchHitView => ({
  file: { id, areaKey: 'a', folderId: null, name: `file-${id}.pdf`, extension: 'pdf', family, sizeBytes: 10, scanStatus: 'CLEAN' },
  areaKey: 'a',
  areaName: 'Area',
  folderNames: [],
  folderParam: '/',
  ...overrides,
});

describe('places', () => {
  it('offers the folder only below the root, all areas only with several, drives only when connected', () => {
    assert.deepEqual(fileSearchPlacesOf({ hasOpenFolder: true, hasSeveralAreas: true, hasConnectedDrives: true }), ['folder', 'area', 'all', 'drives']);
    assert.deepEqual(fileSearchPlacesOf({ hasOpenFolder: false, hasSeveralAreas: false, hasConnectedDrives: false }), ['area']);
    assert.deepEqual(fileSearchPlacesOf({ hasOpenFolder: false, hasSeveralAreas: true, hasConnectedDrives: true }), ['area', 'all', 'drives']);
  });
  it('widens one step, stops at the widest', () => {
    const places = ['folder', 'area', 'all', 'drives'] as const;
    assert.equal(widenFileSearchPlace('folder', places), 'area');
    assert.equal(widenFileSearchPlace('all', places), 'drives');
    assert.equal(widenFileSearchPlace('drives', places), null);
    assert.equal(widenFileSearchPlace('folder', ['area', 'all']), 'area');
  });
  it('maps the scope kinds of the drive service', () => {
    assert.equal(fileSearchPlaceOfScopeKind('ALL_SPACES'), 'all');
    assert.equal(fileSearchPlaceOfScopeKind('CONNECTED_DRIVE'), 'drives');
    assert.equal(fileSearchPlaceOfScopeKind('ELSEWHERE'), null);
  });
});

describe('reasons and locations', () => {
  it('names the location of a passage: page, slide, sheet, line', () => {
    assert.deepEqual(fileSearchLocationOf({ page: 7, pageKind: 'SLIDE' }), { kind: 'slide', number: 7 });
    assert.deepEqual(fileSearchLocationOf({ page: 2, pageKind: 'SHEET' }), { kind: 'sheet', number: 2 });
    assert.deepEqual(fileSearchLocationOf({ page: 3 }), { kind: 'page', number: 3 });
    assert.deepEqual(fileSearchLocationOf({ line: 41 }), { kind: 'line', number: 41 });
    assert.equal(fileSearchLocationOf({ page: 0, line: null }), null);
  });
  it('reads the reason from the rank class', () => {
    assert.equal(fileSearchReasonOf(hit(1, { rankClass: 'EXACT_NAME', passage: 'x', page: 1 })).kind, 'name');
    assert.deepEqual(fileSearchReasonOf(hit(1, { rankClass: 'ALL_WORDS', passage: 'the words', page: 3 })), { kind: 'content', location: { kind: 'page', number: 3 } });
    assert.deepEqual(fileSearchReasonOf(hit(1, { rankClass: 'MEANING', passage: 'an eye', line: 5 })), { kind: 'meaning', location: { kind: 'line', number: 5 } });
    // all words in the name and no passage: a name hit
    assert.equal(fileSearchReasonOf(hit(1, { rankClass: 'PHRASE', nameHighlights: [{ start: 0, length: 4 }] })).kind, 'name');
  });
  it('falls back to matchedBy of an older service, and to name without anything', () => {
    assert.equal(fileSearchReasonOf(hit(1, { matchedBy: 'MEANING' })).kind, 'meaning');
    assert.equal(fileSearchReasonOf(hit(1, { matchedBy: 'WORDS', passage: 'p' })).kind, 'content');
    assert.equal(fileSearchReasonOf(hit(1)).kind, 'name');
  });
  it('lists the own passage first, then the further matches', () => {
    const passages = fileSearchPassagesOf(hit(1, { passage: 'one', line: 5, furtherMatches: [{ passage: 'two', line: 19 }, { passage: '' }] }));
    assert.deepEqual(passages.map(passage => passage.passage), ['one', 'two']);
  });
});

describe('marks', () => {
  it('splits a text into literal runs, clamped and merged', () => {
    assert.deepEqual(fileSearchTextSegmentsOf('Hauptpreis der Aktion', [{ start: 0, length: 10 }, { start: 15, length: 99 }]), [
      { text: 'Hauptpreis', mark: 'literal' },
      { text: ' der ', mark: null },
      { text: 'Aktion', mark: 'literal' },
    ]);
    assert.deepEqual(fileSearchTextSegmentsOf('abc', [{ start: -3, length: 2 }, { start: 1, length: 0 }]), [{ text: 'abc', mark: null }]);
    assert.deepEqual(fileSearchTextSegmentsOf('', [{ start: 0, length: 1 }]), []);
  });
  it('marks the sentence matched by meaning, a literal mark wins inside it', () => {
    const segments = fileSearchTextSegmentsOf('… the first prize is drawn on 5 June …', [{ start: 6, length: 5 }], 'The first prize is drawn');
    assert.deepEqual(segments, [
      { text: '… ', mark: null },
      { text: 'the ', mark: 'meaning' },
      { text: 'first', mark: 'literal' },
      { text: ' prize is drawn', mark: 'meaning' },
      { text: ' on 5 June …', mark: null },
    ]);
  });
  it('counts UTF-16 code units like the service', () => {
    const text = '😀 Auge';
    assert.deepEqual(fileSearchTextSegmentsOf(text, [{ start: 3, length: 4 }]).at(-1), { text: 'Auge', mark: 'literal' });
  });
});

describe('the list', () => {
  it('keeps shown hits on top, adds the new ones below (no jump)', () => {
    const names = [hit(1), hit(2)];
    const shown = names.map(entry => `a:${entry.file.id}`);
    const complete = [hit(3), hit(2), hit(4), hit(1)];
    assert.deepEqual(stableFileSearchOrderOf(shown, complete).map(entry => entry.file.id), [1, 2, 3, 4]);
    assert.deepEqual(stableFileSearchOrderOf([], complete).map(entry => entry.file.id), [3, 2, 4, 1]);
    // a shown hit the answer no longer holds leaves
    assert.deepEqual(stableFileSearchOrderOf(['a:9', 'a:3'], complete).map(entry => entry.file.id), [3, 2, 4, 1]);
  });
  it('prefers the grid when most hits are pictures', () => {
    assert.equal(isFileSearchGridPreferred([hit(1, {}, 'IMAGE'), hit(2, {}, 'IMAGE'), hit(3)]), true);
    assert.equal(isFileSearchGridPreferred([hit(1, {}, 'IMAGE'), hit(2), hit(3), hit(4, {}, 'VECTOR')]), false);
    assert.equal(isFileSearchGridPreferred([hit(1, {}, 'IMAGE'), hit(2, {}, 'IMAGE')]), false);
  });
  it('tells a question from words', () => {
    assert.equal(isFileSearchQuestion('What can I win in spring?'), true);
    assert.equal(isFileSearchQuestion('invoice?'), false);
    assert.equal(isFileSearchQuestion('spring prize'), false);
  });
});

describe('request', () => {
  const context = { places: ['folder', 'area', 'all'] as const, areaKey: 'a', folderId: 12, today: new Date(2026, 11, 13) };
  it('runs nothing without words or a filter', () => {
    assert.equal(fileSearchRequestOf(EMPTY_FILE_SEARCH_VALUES, context), null);
    assert.equal(fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, q: '   ' }, context), null);
  });
  it('starts at the first place, sends the folder only for the folder place', () => {
    const request = fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, q: ' auge ' }, context);
    assert.equal(request?.q, 'auge');
    assert.equal(request?.place, 'folder');
    assert.equal(request?.folderId, 12);
    assert.equal(request?.sort, 'best');
    assert.equal(request?.includeBelowCut, false);
    const wider = fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, q: 'auge', place: 'all', weaker: '1', sort: 'name' }, context);
    assert.deepEqual([wider?.place, wider?.folderId, wider?.includeBelowCut, wider?.sort], ['all', null, true, 'name']);
    assert.equal(fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, q: 'x', place: 'drives' }, context)?.place, 'folder');
  });
  it('turns families and periods into filters', () => {
    const request = fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, families: 'IMAGE,NOPE,PDF,IMAGE', period: 'week' }, context);
    assert.deepEqual(request?.families, ['IMAGE', 'PDF']);
    assert.deepEqual([request?.changedFrom, request?.changedTo], ['2026-12-07', '2026-12-13']);
    const custom = fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, period: 'custom', from: '2026-01-01' }, context);
    assert.deepEqual([custom?.changedFrom, custom?.changedTo], ['2026-01-01', undefined]);
  });
  it('computes the four periods in local days', () => {
    const today = new Date(2026, 11, 13, 22, 30);
    assert.deepEqual(fileSearchPeriodRangeOf('today', today), { changedFrom: '2026-12-13', changedTo: '2026-12-13' });
    assert.deepEqual(fileSearchPeriodRangeOf('month', today), { changedFrom: '2026-11-14', changedTo: '2026-12-13' });
    assert.deepEqual(fileSearchPeriodRangeOf('year', today), { changedFrom: '2026-01-01', changedTo: '2026-12-13' });
  });
});

describe('recent searches and recently opened', () => {
  const memory = () => {
    const items = new Map<string, string>();
    return { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value) };
  };
  it('puts the newest first, the same words once, at most six', () => {
    let list = addFileSearchRecent([], { q: 'auge', place: 'folder', count: 14 });
    list = addFileSearchRecent(list, { q: 'Rechnung', place: 'all', count: 3 });
    list = addFileSearchRecent(list, { q: 'AUGE', place: 'area', count: 18 });
    assert.deepEqual(list.map(entry => entry.q), ['AUGE', 'Rechnung']);
    for (let index = 0; index < 10; index++) list = addFileSearchRecent(list, { q: `q${index}`, place: 'area', count: null });
    assert.equal(list.length, 6);
    assert.equal(addFileSearchRecent(list, { q: '  ', place: 'area', count: null }).length, 6);
  });
  it('round-trips through a storage and drops foreign shapes', () => {
    const storage = memory();
    writeFileSearchList(storage, 'k', [{ q: 'auge', place: 'folder', count: 14 }, { q: 3 }, { q: 'x', place: 'mars' }]);
    assert.deepEqual(readFileSearchRecents(storage, 'k'), [{ q: 'auge', place: 'folder', count: 14 }]);
    storage.setItem('broken', '{not json');
    assert.deepEqual(readFileSearchRecents(storage, 'broken'), []);
    assert.deepEqual(readFileSearchRecents(null, 'k'), []);
  });
  it('keeps opened files once, newest first, with a safe folder', () => {
    const storage = memory();
    const opened = addFileSearchOpened(
      addFileSearchOpened([], { areaKey: 'a', fileId: 1, name: 'eye.png', family: 'IMAGE', extension: 'png', folderParam: '/x' }),
      { areaKey: 'a', fileId: 1, name: 'eye.png', family: 'IMAGE', extension: 'png', folderParam: '/x' }
    );
    assert.equal(opened.length, 1);
    writeFileSearchList(storage, 'o', [...opened, { areaKey: 'a', fileId: 2, name: 'n', family: 'PDF', extension: 'pdf', folderParam: 'javascript:x' }, { name: 'bad' }]);
    assert.deepEqual(
      readFileSearchOpened(storage, 'o').map(entry => [entry.fileId, entry.folderParam]),
      [
        [1, '/x'],
        [2, '/'],
      ]
    );
  });
  it('survives a throwing storage', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    assert.deepEqual(readFileSearchRecents(throwing, 'k'), []);
    assert.doesNotThrow(() => writeFileSearchList(throwing, 'k', []));
  });
});

describe('keys', () => {
  const field = { inField: true, isGrid: false, canWiden: true };
  const list = { inField: false, isGrid: true, canWiden: false };
  it('opens the search with / and ⌘K or Ctrl+K', () => {
    assert.equal(isFileSearchOpenKey({ key: '/' }), true);
    assert.equal(isFileSearchOpenKey({ key: 'k', metaKey: true }), true);
    assert.equal(isFileSearchOpenKey({ key: 'K', ctrlKey: true }), true);
    assert.equal(isFileSearchOpenKey({ key: 'k' }), false);
  });
  it('maps the keys of the field', () => {
    assert.equal(fileSearchKeyActionOf({ key: 'ArrowDown' }, field), 'next');
    assert.equal(fileSearchKeyActionOf({ key: 'Enter' }, field), 'open');
    assert.equal(fileSearchKeyActionOf({ key: 'Enter', metaKey: true }, field), 'folder');
    assert.equal(fileSearchKeyActionOf({ key: 'Enter', ctrlKey: true }, field), 'folder');
    assert.equal(fileSearchKeyActionOf({ key: 'Escape' }, field), 'clear');
    assert.equal(fileSearchKeyActionOf({ key: 'Tab' }, field), 'widen');
    assert.equal(fileSearchKeyActionOf({ key: 'Tab', shiftKey: true }, field), null);
    assert.equal(fileSearchKeyActionOf({ key: 'Tab' }, { ...field, canWiden: false }), null);
    assert.equal(fileSearchKeyActionOf({ key: ' ' }, field), null);
    assert.equal(fileSearchKeyActionOf({ key: 'ArrowLeft' }, field), null);
    assert.equal(fileSearchKeyActionOf({ key: 'Home' }, field), null);
  });
  it('maps the keys of the grid', () => {
    assert.equal(fileSearchKeyActionOf({ key: 'ArrowRight' }, list), 'right');
    assert.equal(fileSearchKeyActionOf({ key: ' ' }, list), 'open');
    assert.equal(fileSearchKeyActionOf({ key: 'End' }, list), 'last');
    assert.equal(fileSearchKeyActionOf({ key: 'Tab' }, list), null);
  });
  it('moves the active hit in the list and the grid', () => {
    assert.equal(moveFileSearchActive(-1, 'next', 5), 0);
    assert.equal(moveFileSearchActive(4, 'next', 5), 4);
    assert.equal(moveFileSearchActive(0, 'previous', 5), -1);
    assert.equal(moveFileSearchActive(1, 'next', 10, 4), 5);
    assert.equal(moveFileSearchActive(2, 'previous', 10, 4), 2);
    assert.equal(moveFileSearchActive(6, 'previous', 10, 4), 2);
    assert.equal(moveFileSearchActive(3, 'right', 4), 3);
    assert.equal(moveFileSearchActive(0, 'left', 4), 0);
    assert.equal(moveFileSearchActive(2, 'last', 9), 8);
    assert.equal(moveFileSearchActive(0, 'next', 0), -1);
  });
});
