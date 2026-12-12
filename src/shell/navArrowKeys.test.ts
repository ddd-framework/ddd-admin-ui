import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { shellNavKeyAction, type ShellNavKeyRow } from './navArrowKeys.ts';

// Home | Catalog (open) > Items, Reports | Settings (closed) | People
const ROWS: ShellNavKeyRow[] = [
  { depth: 0, group: false, expanded: false },
  { depth: 0, group: true, expanded: true },
  { depth: 1, group: false, expanded: false },
  { depth: 1, group: false, expanded: false },
  { depth: 0, group: true, expanded: false },
  { depth: 0, group: false, expanded: false },
];

describe('the side menu arrow keys', () => {
  it('↓ ↑ move to the next / previous visible row and stop at the ends', () => {
    assert.deepEqual(shellNavKeyAction(ROWS, 0, 'ArrowDown'), { focus: 1 });
    assert.deepEqual(shellNavKeyAction(ROWS, 3, 'ArrowDown'), { focus: 4 });
    assert.equal(shellNavKeyAction(ROWS, 5, 'ArrowDown'), null);
    assert.deepEqual(shellNavKeyAction(ROWS, 2, 'ArrowUp'), { focus: 1 });
    assert.equal(shellNavKeyAction(ROWS, 0, 'ArrowUp'), null);
  });

  it('Home and End: the first and the last row', () => {
    assert.deepEqual(shellNavKeyAction(ROWS, 3, 'Home'), { focus: 0 });
    assert.deepEqual(shellNavKeyAction(ROWS, 1, 'End'), { focus: 5 });
  });

  it('→ opens a closed group, enters an open one, does nothing on an entry', () => {
    assert.deepEqual(shellNavKeyAction(ROWS, 4, 'ArrowRight'), { toggle: 4 });
    assert.deepEqual(shellNavKeyAction(ROWS, 1, 'ArrowRight'), { focus: 2 });
    assert.equal(shellNavKeyAction(ROWS, 0, 'ArrowRight'), null);
    assert.equal(shellNavKeyAction([{ depth: 0, group: true, expanded: true }], 0, 'ArrowRight'), null, 'an open group without visible entries');
  });

  it('← closes an open group, goes up from an entry to its group, does nothing on a closed top row', () => {
    assert.deepEqual(shellNavKeyAction(ROWS, 1, 'ArrowLeft'), { toggle: 1 });
    assert.deepEqual(shellNavKeyAction(ROWS, 3, 'ArrowLeft'), { focus: 1 });
    assert.equal(shellNavKeyAction(ROWS, 4, 'ArrowLeft'), null);
    assert.equal(shellNavKeyAction(ROWS, 0, 'ArrowLeft'), null);
  });

  it('other keys are not the list’s', () => {
    assert.equal(shellNavKeyAction(ROWS, 0, 'Enter'), null);
    assert.equal(shellNavKeyAction(ROWS, 0, 'a'), null);
  });
});
