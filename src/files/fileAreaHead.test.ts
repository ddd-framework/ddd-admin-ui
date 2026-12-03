import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  clearedFileFilterValuesOf,
  defaultFileAreaTileToneOf,
  fileAreaUsageMeterOf,
  fileFilterChipsOf,
  fileListStateOf,
} from './fileAreaHead.ts';

describe('area tile tones', () => {
  it('maps the kinds of the boards to their tones', () => {
    assert.equal(defaultFileAreaTileToneOf('library'), 'warm');
    assert.equal(defaultFileAreaTileToneOf('team'), 'brand');
    assert.equal(defaultFileAreaTileToneOf('personal'), 'highlight');
    assert.equal(defaultFileAreaTileToneOf('internal'), 'ink');
    assert.equal(defaultFileAreaTileToneOf('shared'), 'highlight');
    assert.equal(defaultFileAreaTileToneOf('sharedFolder'), 'drive');
    assert.equal(defaultFileAreaTileToneOf('unassigned'), 'mute');
  });

  it('falls back to the quiet tint', () => {
    assert.equal(defaultFileAreaTileToneOf(null), 'mute');
    assert.equal(defaultFileAreaTileToneOf('area'), 'mute');
  });
});

describe('usage meter', () => {
  it('shows a sliver for any use and warns from 90 %', () => {
    assert.deepEqual(fileAreaUsageMeterOf(10, 100_000), { percent: 1, tone: 'normal' });
    assert.deepEqual(fileAreaUsageMeterOf(0, 100), { percent: 0, tone: 'normal' });
    assert.deepEqual(fileAreaUsageMeterOf(91, 100), { percent: 91, tone: 'warning' });
    assert.deepEqual(fileAreaUsageMeterOf(120, 100), { percent: 100, tone: 'danger' });
    assert.deepEqual(fileAreaUsageMeterOf(5, 0), { percent: 100, tone: 'danger' });
  });
});

describe('filter chips', () => {
  it('lists the set filters with the keys they clear', () => {
    const chips = fileFilterChipsOf({ q: 'report', types: 'PDF,DOCUMENT', ufrom: '2026-12-01', uto: '', by: 'account:7', from: '' });
    assert.deepEqual(
      chips.map(chip => [chip.key, chip.clears]),
      [
        ['types', ['types']],
        ['updated', ['ufrom', 'uto']],
        ['by', ['by']],
      ]
    );
    assert.deepEqual(clearedFileFilterValuesOf(['ufrom', 'uto']), { ufrom: '', uto: '' });
  });
});

describe('list state', () => {
  it('keeps rows while a reload runs and names the empty cases', () => {
    assert.equal(fileListStateOf({ isLoading: true, isError: false, count: 3, filterActive: false }), 'rows');
    assert.equal(fileListStateOf({ isLoading: true, isError: false, count: 0, filterActive: false }), 'loading');
    assert.equal(fileListStateOf({ isLoading: false, isError: true, count: 0, filterActive: false }), 'error');
    assert.equal(fileListStateOf({ isLoading: false, isError: false, count: 0, filterActive: true }), 'noResults');
    assert.equal(fileListStateOf({ isLoading: false, isError: false, count: 0, filterActive: false }), 'empty');
  });
});
