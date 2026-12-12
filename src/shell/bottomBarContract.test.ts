import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import {
  BOTTOM_BAR_ATTRIBUTE,
  BOTTOM_BAR_COMPOSER_FOCUS_EVENT,
  BOTTOM_BAR_CSS_VARIABLES,
  BOTTOM_BAR_HIDING_BODY_CLASS,
  BOTTOM_BAR_STATES,
  bottomBarStateOf,
  isBottomBarComposerFocused,
  isVirtualKeyboardOpen,
  keyboardInsetOf,
  pixelsOf,
  setBottomBarComposerFocused,
} from './bottomBarContract.ts';

describe('the bottom bar contract', () => {
  it('names exactly the agreed attribute, states, properties and body class', () => {
    assert.equal(BOTTOM_BAR_ATTRIBUTE, 'data-ddd-bottom-bar');
    assert.deepEqual({ ...BOTTOM_BAR_STATES }, { rest: 'rest', composer: 'composer', other: 'other' });
    assert.deepEqual(
      { ...BOTTOM_BAR_CSS_VARIABLES },
      {
        menuWidth: '--ddd-bottom-bar-menu-width',
        contentInsetLeft: '--ddd-content-inset-left',
        keyboardInset: '--ddd-keyboard-inset',
        lift: '--ddd-bottom-bar-lift',
        composerBandHeight: '--ddd-composer-band-height',
      }
    );
    assert.equal(BOTTOM_BAR_HIDING_BODY_CLASS, 'agent-modal-open');
  });

  it('the state: a focused composer wins, then an open keyboard, else rest', () => {
    assert.equal(bottomBarStateOf({ composerFocused: true, keyboardOpen: true }), 'composer');
    assert.equal(bottomBarStateOf({ composerFocused: true, keyboardOpen: false }), 'composer');
    assert.equal(bottomBarStateOf({ composerFocused: false, keyboardOpen: true }), 'other');
    assert.equal(bottomBarStateOf({ composerFocused: false, keyboardOpen: false }), 'rest');
  });

  it('an open shell overlay (the menu sheet) is other, over a focused composer too; closed again: rest', () => {
    assert.equal(bottomBarStateOf({ composerFocused: false, keyboardOpen: false, overlayOpen: true }), 'other');
    assert.equal(bottomBarStateOf({ composerFocused: true, keyboardOpen: false, overlayOpen: true }), 'other');
    assert.equal(bottomBarStateOf({ composerFocused: false, keyboardOpen: false, overlayOpen: false }), 'rest');
  });

  it('the keyboard inset: what the visual viewport leaves uncovered, never below 0', () => {
    assert.equal(keyboardInsetOf(800, 800, 0), 0);
    assert.equal(keyboardInsetOf(800, 460.4, 0), 340);
    assert.equal(keyboardInsetOf(800, 460, 20), 320);
    assert.equal(keyboardInsetOf(800, 900, 0), 0);
  });

  it('the keyboard is open over 120 px; without a visual viewport a focused field on a touch screen counts', () => {
    assert.equal(isVirtualKeyboardOpen({ inset: 121, hasVisualViewport: true, textEntryFocused: false, coarsePointer: false }), true);
    assert.equal(isVirtualKeyboardOpen({ inset: 120, hasVisualViewport: true, textEntryFocused: true, coarsePointer: true }), false);
    assert.equal(isVirtualKeyboardOpen({ inset: 0, hasVisualViewport: false, textEntryFocused: true, coarsePointer: true }), true);
    assert.equal(isVirtualKeyboardOpen({ inset: 0, hasVisualViewport: false, textEntryFocused: true, coarsePointer: false }), false);
  });

  it('pixels: whole, never negative', () => {
    assert.equal(pixelsOf(0), '0px');
    assert.equal(pixelsOf(112.6), '113px');
    assert.equal(pixelsOf(-4), '0px');
  });
});

describe('setBottomBarComposerFocused', () => {
  const globals = globalThis as { document?: unknown; CustomEvent?: unknown };
  const originalDocument = globals.document;
  afterEach(() => {
    globals.document = originalDocument;
    setBottomBarComposerFocused(false);
  });

  it('is safe without a document (server) and remembers the last report', () => {
    globals.document = undefined;
    setBottomBarComposerFocused(true);
    assert.equal(isBottomBarComposerFocused(), true);
    setBottomBarComposerFocused(false);
    assert.equal(isBottomBarComposerFocused(), false);
  });

  it('turns a shown bar to composer at once and tells the shell through its event; writes nothing without a bar', () => {
    const attributes = new Map<string, string>();
    const events: { type: string; focused: unknown }[] = [];
    globals.document = {
      body: {
        hasAttribute: (name: string) => attributes.has(name),
        setAttribute: (name: string, value: string) => attributes.set(name, value),
      },
      dispatchEvent: (event: Event) => {
        events.push({ type: event.type, focused: (event as CustomEvent<{ focused: boolean }>).detail.focused });
        return true;
      },
    };
    setBottomBarComposerFocused(true);
    assert.equal(attributes.has(BOTTOM_BAR_ATTRIBUTE), false, 'no bar: no attribute');
    attributes.set(BOTTOM_BAR_ATTRIBUTE, 'rest');
    setBottomBarComposerFocused(true);
    assert.equal(attributes.get(BOTTOM_BAR_ATTRIBUTE), 'composer');
    setBottomBarComposerFocused(false);
    assert.equal(attributes.get(BOTTOM_BAR_ATTRIBUTE), 'composer', 'the shell, not the helper, writes rest / other again');
    assert.deepEqual(events, [
      { type: BOTTOM_BAR_COMPOSER_FOCUS_EVENT, focused: true },
      { type: BOTTOM_BAR_COMPOSER_FOCUS_EVENT, focused: true },
      { type: BOTTOM_BAR_COMPOSER_FOCUS_EVENT, focused: false },
    ]);
  });
});
