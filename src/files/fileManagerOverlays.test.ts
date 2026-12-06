import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FILE_MANAGER_OVERLAY_SELECTOR, overlayOf, pasteReachesFileManager } from './fileManagerOverlays.ts';

/** An element whose `closest` answers with the overlay it sits in (or none). */
const element = (overlay: Element | null) =>
  ({ closest: (selector: string) => (selector === FILE_MANAGER_OVERLAY_SELECTOR ? overlay : null) }) as unknown as Element;

describe('file manager overlays', () => {
  it('names dialogs, alert dialogs and menus', () => {
    assert.equal(FILE_MANAGER_OVERLAY_SELECTOR, '[role="dialog"], [role="alertdialog"], [role="menu"]');
    assert.equal(overlayOf(null), null);
  });

  it('lets a paste reach the manager from the page or from the dialog the manager sits in', () => {
    const page = element(null);
    assert.equal(pasteReachesFileManager(null, page), true);
    assert.equal(pasteReachesFileManager(element(null), page), true);
    const dialog = {} as Element;
    assert.equal(pasteReachesFileManager(element(dialog), element(dialog)), true);
  });

  it('keeps a paste out when the focus sits in a dialog, alert dialog or menu over the manager', () => {
    const overlay = {} as Element;
    assert.equal(pasteReachesFileManager(element(overlay), element(null)), false);
    assert.equal(pasteReachesFileManager(element(overlay), element({} as Element)), false);
  });
});
