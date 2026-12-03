import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileManagerAdapterKindOf } from './fileManagerAdapter.ts';

describe('the kind the file manager keys its body by', () => {
  it('is the adapter kind, so adapters of one kind keep the mounted body', () => {
    assert.equal(fileManagerAdapterKindOf({ kind: 'clouddrive' }), 'clouddrive');
    assert.equal(fileManagerAdapterKindOf({ kind: 'clouddrive' }), fileManagerAdapterKindOf({ kind: 'clouddrive' }));
  });

  it('differs between kinds, so another kind of adapter mounts a fresh body', () => {
    assert.notEqual(fileManagerAdapterKindOf({ kind: 'clouddrive' }), fileManagerAdapterKindOf({ kind: 'clouddrive-external' }));
  });

  it('is one default for every adapter without a kind (unchanged behaviour)', () => {
    assert.equal(fileManagerAdapterKindOf({}), 'default');
    assert.equal(fileManagerAdapterKindOf({ kind: '' }), 'default');
  });
});
