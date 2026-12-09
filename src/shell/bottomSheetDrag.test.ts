import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bottomSheetDragOffset, shouldCloseBottomSheetAfterDrag } from './bottomSheetDrag.ts';

describe('the bottom sheet drag handle', () => {
  it('follows a drag down, never lifts above its place', () => {
    assert.equal(bottomSheetDragOffset(40), 40);
    assert.equal(bottomSheetDragOffset(-30), 0);
  });

  it('closes after a third of its height, at most 96 px', () => {
    assert.equal(shouldCloseBottomSheetAfterDrag(20, 600), false);
    assert.equal(shouldCloseBottomSheetAfterDrag(96, 600), true);
    assert.equal(shouldCloseBottomSheetAfterDrag(60, 150), true);
    assert.equal(shouldCloseBottomSheetAfterDrag(40, 150), false);
    assert.equal(shouldCloseBottomSheetAfterDrag(-200, 600), false);
  });
});
