import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isFocusFreeAfterDialogClose } from './dialogFocus.ts';

describe('isFocusFreeAfterDialogClose', () => {
  const body = { isConnected: true };

  it('returns the focus while nobody holds it', () => {
    assert.equal(isFocusFreeAfterDialogClose({ activeElement: body, body }), true);
    assert.equal(isFocusFreeAfterDialogClose({ activeElement: null, body }), true);
    assert.equal(isFocusFreeAfterDialogClose({ activeElement: { isConnected: false }, body }), true);
    assert.equal(isFocusFreeAfterDialogClose(null), true);
  });

  it('leaves a focus another element took while the dialog closed (an editor that inserted the answer)', () => {
    assert.equal(isFocusFreeAfterDialogClose({ activeElement: { isConnected: true }, body }), false);
  });
});
