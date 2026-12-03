import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileSelectionRunsOf, nextFileSelection } from './fileSelection.ts';

const KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];
const selectedOf = (keys: readonly string[]) => (key: string) => keys.includes(key);

describe('fileSelectionRunsOf', () => {
  it('draws consecutive selected rows as one run, rounded only at its edges', () => {
    const runs = fileSelectionRunsOf(KEYS, selectedOf(['b', 'c', 'd', 'f']));
    assert.deepEqual(Object.fromEntries(runs.positions), { b: 'start', c: 'middle', d: 'end', f: 'single' });
  });
  it('names the unselected rows right before a run (their divider is dropped)', () => {
    const runs = fileSelectionRunsOf(KEYS, selectedOf(['b', 'c', 'f']));
    assert.deepEqual([...runs.beforeRun], ['a', 'e']);
  });
  it('has no runs without a selection', () => {
    const runs = fileSelectionRunsOf(KEYS, () => false);
    assert.equal(runs.positions.size, 0);
    assert.equal(runs.beforeRun.size, 0);
  });
  it('treats a selection of every row as one run', () => {
    const runs = fileSelectionRunsOf(['a', 'b'], () => true);
    assert.deepEqual(Object.fromEntries(runs.positions), { a: 'start', b: 'end' });
  });
});

describe('nextFileSelection', () => {
  const empty = { selected: [], anchor: null };
  it('selects only the clicked row on a plain click', () => {
    assert.deepEqual(nextFileSelection(KEYS, { selected: ['a', 'b'], anchor: 'a' }, { key: 'd' }), { selected: ['d'], anchor: 'd' });
  });
  it('adds and removes a row with ⌘ / Ctrl, in the shown order', () => {
    const added = nextFileSelection(KEYS, { selected: ['d'], anchor: 'd' }, { key: 'b', toggle: true });
    assert.deepEqual(added, { selected: ['b', 'd'], anchor: 'b' });
    assert.deepEqual(nextFileSelection(KEYS, added, { key: 'd', toggle: true }), { selected: ['b'], anchor: 'd' });
  });
  it('selects the range from the anchor with Shift, either direction, keeping the anchor', () => {
    assert.deepEqual(nextFileSelection(KEYS, { selected: ['b'], anchor: 'b' }, { key: 'd', range: true }), { selected: ['b', 'c', 'd'], anchor: 'b' });
    assert.deepEqual(nextFileSelection(KEYS, { selected: ['e'], anchor: 'e' }, { key: 'c', range: true }), { selected: ['c', 'd', 'e'], anchor: 'e' });
  });
  it('adds the range to the selection with ⌘ / Ctrl + Shift', () => {
    assert.deepEqual(nextFileSelection(KEYS, { selected: ['a', 'e'], anchor: 'e' }, { key: 'f', range: true, toggle: true }), {
      selected: ['a', 'e', 'f'],
      anchor: 'e',
    });
  });
  it('selects only the row on Shift without an anchor', () => {
    assert.deepEqual(nextFileSelection(KEYS, empty, { key: 'c', range: true }), { selected: ['c'], anchor: 'c' });
  });
  it('ignores a click on a key that is not shown', () => {
    const current = { selected: ['a'], anchor: 'a' };
    assert.equal(nextFileSelection(KEYS, current, { key: 'z' }), current);
  });
});
