import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type FileAreaSearchProgressMap, isFileAreaSearchRequestActive, reduceFileAreaSearch, summarizeFileAreaSearch } from './fileAreaSearch.ts';

type Hit = { id: number };
const start = (): FileAreaSearchProgressMap<Hit> =>
  reduceFileAreaSearch<Hit>(new Map(), { type: 'started', areaKeys: [1, 2, 3], unavailable: new Map([['4', 'The connection has expired.']]) });

describe('search over areas', () => {
  it('starts every area as searching and names an unavailable one', () => {
    const state = start();
    assert.deepEqual([...state.entries()].map(([key, progress]) => [key, progress.status]), [
      ['1', 'searching'],
      ['2', 'searching'],
      ['3', 'searching'],
      ['4', 'unavailable'],
    ]);
    assert.equal(state.get('4')?.reason, 'The connection has expired.');
    assert.deepEqual(summarizeFileAreaSearch(state), { hitCount: 0, areaCount: 4, areasWithHits: 0, areasSearching: 3, areasNotSearched: 1 });
  });

  it('shows each area as soon as it answers: a slow area blocks nothing, a failing one is named', () => {
    let state = start();
    state = reduceFileAreaSearch(state, { type: 'pageArrived', areaKey: 2, hits: [{ id: 21 }, { id: 22 }], continuation: 'next', append: false, unsupportedFilters: ['inContent'] });
    assert.equal(state.get('2')?.status, 'done');
    assert.equal(state.get('1')?.status, 'searching', 'area 1 is still searching, area 2 is shown');
    state = reduceFileAreaSearch(state, { type: 'failed', areaKey: 3, reason: 'The provider does not answer.' });
    assert.equal(state.get('3')?.status, 'error');
    assert.deepEqual(state.get('2')?.unsupportedFilters, ['inContent']);
    assert.deepEqual(summarizeFileAreaSearch(state), { hitCount: 2, areaCount: 4, areasWithHits: 1, areasSearching: 1, areasNotSearched: 2 });
  });

  it('loads more of one area with its own continuation and keeps its hits when a further page fails', () => {
    let state = start();
    state = reduceFileAreaSearch(state, { type: 'pageArrived', areaKey: 1, hits: [{ id: 11 }], continuation: 'c1', append: false });
    state = reduceFileAreaSearch(state, { type: 'moreRequested', areaKey: 1 });
    assert.equal(state.get('1')?.isLoadingMore, true);
    const again = reduceFileAreaSearch(state, { type: 'moreRequested', areaKey: 1 });
    assert.equal(again, state, 'a second request while loading changes nothing');
    state = reduceFileAreaSearch(state, { type: 'pageArrived', areaKey: 1, hits: [{ id: 12 }], continuation: null, append: true, isCut: true });
    assert.deepEqual(state.get('1')?.hits, [{ id: 11 }, { id: 12 }]);
    assert.equal(state.get('1')?.isCut, true);
    assert.equal(reduceFileAreaSearch(state, { type: 'moreRequested', areaKey: 1 }), state, 'nothing more without a continuation');
    state = reduceFileAreaSearch(state, { type: 'failed', areaKey: 1, reason: 'timeout' });
    assert.deepEqual(state.get('1')?.hits, [{ id: 11 }, { id: 12 }]);
    assert.equal(state.get('1')?.status, 'done');
  });

  it('ignores answers of an area outside the request (an older search)', () => {
    const state = start();
    assert.equal(reduceFileAreaSearch(state, { type: 'pageArrived', areaKey: 9, hits: [{ id: 1 }], continuation: null, append: false }), state);
  });

  it('runs only for words or a filter', () => {
    assert.equal(isFileAreaSearchRequestActive({ q: '  ', scope: 'all', inContent: true }), false);
    assert.equal(isFileAreaSearchRequestActive({ q: 'offer', scope: 'all', inContent: true }), true);
    assert.equal(isFileAreaSearchRequestActive({ q: '', scope: 'all', inContent: true, family: 'PDF' }), true);
    assert.equal(isFileAreaSearchRequestActive(null), false);
  });
});
