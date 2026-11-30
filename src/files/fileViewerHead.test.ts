import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileViewerHeadLayoutOf } from './fileViewerHead.ts';

describe('fileViewerHeadLayoutOf', () => {
  it('keeps the row head of before: a version select of its own, labelled buttons, no menu', () => {
    assert.deepEqual(fileViewerHeadLayoutOf({ variant: 'row', versionCount: 3, hasMenuActions: true, isEditing: false }), {
      showsVersionSelect: true,
      showsMenu: false,
      showsVersionsInMenu: false,
      usesIconButtons: false,
    });
    assert.equal(fileViewerHeadLayoutOf({ variant: 'row', versionCount: 1, hasMenuActions: false, isEditing: false }).showsVersionSelect, false);
  });

  it('moves the version choice of the title head into its ⋯ menu and uses icon buttons', () => {
    assert.deepEqual(fileViewerHeadLayoutOf({ variant: 'title', versionCount: 2, hasMenuActions: false, isEditing: false }), {
      showsVersionSelect: false,
      showsMenu: true,
      showsVersionsInMenu: true,
      usesIconButtons: true,
    });
  });

  it('shows the ⋯ menu only when it has something to offer', () => {
    assert.equal(fileViewerHeadLayoutOf({ variant: 'title', versionCount: 1, hasMenuActions: false, isEditing: false }).showsMenu, false);
    assert.equal(fileViewerHeadLayoutOf({ variant: 'title', versionCount: 1, hasMenuActions: true, isEditing: false }).showsMenu, true);
  });

  it('offers no version choice while a text edit is open', () => {
    const layout = fileViewerHeadLayoutOf({ variant: 'title', versionCount: 4, hasMenuActions: false, isEditing: true });
    assert.equal(layout.showsVersionsInMenu, false);
    assert.equal(layout.showsMenu, false);
    assert.equal(fileViewerHeadLayoutOf({ variant: 'row', versionCount: 4, hasMenuActions: false, isEditing: true }).showsVersionSelect, false);
  });
});
