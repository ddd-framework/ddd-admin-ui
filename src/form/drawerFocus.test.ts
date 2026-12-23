import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { drawerFocusElementOf } from './drawerFocus.ts';

const element = (isConnected = true) => ({ isConnected, focus: () => {} });

describe('drawerFocusElementOf', () => {
  it('answers null without a target', () => {
    assert.equal(drawerFocusElementOf(undefined, { querySelector: () => element() }), null);
  });

  it('reads a ref', () => {
    const target = element();
    assert.equal(drawerFocusElementOf({ current: target as unknown as HTMLElement }, null), target);
    assert.equal(drawerFocusElementOf({ current: null }, null), null);
  });

  it('queries a selector in the given root', () => {
    const target = element();
    const seen: string[] = [];
    const root = { querySelector: (selector: string) => (seen.push(selector), target) };
    assert.equal(drawerFocusElementOf('[name="title"]', root), target);
    assert.deepEqual(seen, ['[name="title"]']);
  });

  it('answers null for no root, no match, an empty or invalid selector', () => {
    assert.equal(drawerFocusElementOf('#title', null), null);
    assert.equal(drawerFocusElementOf('#title', { querySelector: () => null }), null);
    assert.equal(drawerFocusElementOf('  ', { querySelector: () => element() }), null);
    const throwing = {
      querySelector: () => {
        throw new Error('not a valid selector');
      },
    };
    assert.equal(drawerFocusElementOf('[[', throwing), null);
  });

  it('skips an element no longer in the document and anything that cannot take the focus', () => {
    assert.equal(drawerFocusElementOf({ current: element(false) as unknown as HTMLElement }, null), null);
    assert.equal(drawerFocusElementOf('#x', { querySelector: () => ({}) }), null);
  });
});
