import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type FileSearchHitView, type FileSearchPlaceResult, type FileSearchResultSetView, fileSearchActiveSetKeyOf, fileSearchResultOfSet, fileSearchSetsOf } from './fileSearchModel.ts';

const hitOf = (id: string): FileSearchHitView => ({ areaKey: 1, file: { id, name: `${id}.pdf`, family: 'PDF', extension: 'pdf' } }) as unknown as FileSearchHitView;

const setOf = (key: string, hits: FileSearchHitView[], fields: Partial<FileSearchResultSetView> = {}): FileSearchResultSetView => ({ key, label: `Drive ${key}`, status: 'done', hits, count: hits.length, ...fields });

describe('the result sets of a place', () => {
  const loadMoreOfSales = () => undefined;
  const place: FileSearchPlaceResult = {
    status: 'done',
    hits: [hitOf('merged')],
    count: 9,
    durationMs: 120,
    sets: [setOf('sales', [hitOf('s1'), hitOf('s2')], { hasMore: true, onLoadMore: loadMoreOfSales }), setOf('marketing', [hitOf('m1')], { note: 'slow drive' })],
  };

  it('draws two or more sets as sets, one or none as the place', () => {
    assert.equal(fileSearchSetsOf(place)?.length, 2);
    assert.equal(fileSearchSetsOf({ ...place, sets: [setOf('only', [])] }), null);
    assert.equal(fileSearchSetsOf({ status: 'done', hits: [] }), null);
    assert.equal(fileSearchSetsOf(undefined), null);
  });

  it('keeps the chosen set while the place has it, else the first', () => {
    const sets = fileSearchSetsOf(place);
    assert.equal(fileSearchActiveSetKeyOf(sets, 'marketing'), 'marketing');
    assert.equal(fileSearchActiveSetKeyOf(sets, 'gone'), 'sales');
    assert.equal(fileSearchActiveSetKeyOf(sets, null), 'sales');
    assert.equal(fileSearchActiveSetKeyOf(null, 'sales'), null);
  });

  it('draws the chosen set with its own hits, count and paging over the place', () => {
    const sales = fileSearchResultOfSet(place, 'sales');
    assert.deepEqual(sales?.hits.map(hit => hit.file.id), ['s1', 's2']);
    assert.equal(sales?.count, 2);
    assert.equal(sales?.hasMore, true);
    assert.equal(sales?.onLoadMore, loadMoreOfSales, 'the "Show more" of that set only');
    assert.equal(sales?.durationMs, 120, 'the place\'s other fields stay');
    const marketing = fileSearchResultOfSet(place, 'marketing');
    assert.deepEqual(marketing?.hits.map(hit => hit.file.id), ['m1']);
    assert.equal(marketing?.hasMore, false);
    assert.equal(marketing?.onLoadMore, undefined, 'another set never pages through the first');
    assert.equal(marketing?.note, 'slow drive');
    assert.equal(fileSearchResultOfSet({ status: 'done', hits: [hitOf('x')] }, null)?.hits[0]?.file.id, 'x', 'a place without sets as before');
  });
});
