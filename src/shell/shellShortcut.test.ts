import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import {
  isApplePlatformName,
  matchesShellShortcut,
  type ShellShortcut,
  shellShortcutAriaKeys,
  shellShortcutKeyCaps,
  type ShellShortcutKeyEvent,
} from './shellShortcut.ts';
import { createShellShortcutHandler, SIDEBAR_SHORTCUT_KEY } from './useShellShortcut.ts';

const press = (key: string, modifiers: Partial<ShellShortcutKeyEvent> = {}): ShellShortcutKeyEvent => ({
  key,
  code: /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : undefined,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...modifiers,
});

const MOD_B: ShellShortcut = { key: 'b', mod: true };
const LABELS = { ctrl: 'Strg', shift: 'Umschalt', alt: 'Alt' };

describe('matchesShellShortcut: a combination with mod', () => {
  it('is ⌘ on Apple systems, not Ctrl', () => {
    assert.equal(matchesShellShortcut(press('b', { metaKey: true }), MOD_B, true), true);
    assert.equal(matchesShellShortcut(press('b', { ctrlKey: true }), MOD_B, true), false);
    assert.equal(matchesShellShortcut(press('b', { metaKey: true, ctrlKey: true }), MOD_B, true), false);
  });

  it('is Ctrl on other platforms, not ⌘', () => {
    assert.equal(matchesShellShortcut(press('b', { ctrlKey: true }), MOD_B, false), true);
    assert.equal(matchesShellShortcut(press('b', { metaKey: true }), MOD_B, false), false);
  });

  it('needs the modifier and exactly the asked shift and alt', () => {
    assert.equal(matchesShellShortcut(press('b'), MOD_B, false), false);
    assert.equal(matchesShellShortcut(press('B', { ctrlKey: true, shiftKey: true }), MOD_B, false), false);
    assert.equal(matchesShellShortcut(press('B', { ctrlKey: true, shiftKey: true }), { key: 'b', mod: true, shift: true }, false), true);
    assert.equal(matchesShellShortcut(press('b', { ctrlKey: true, altKey: true }), MOD_B, false), false);
  });

  it('does not take another letter on the same physical key (Dvorak: KeyB types x, Ctrl+X stays Cut)', () => {
    assert.equal(matchesShellShortcut({ ...press('x', { ctrlKey: true }), code: 'KeyB' }, MOD_B, false), false);
    assert.equal(matchesShellShortcut({ ...press('b', { ctrlKey: true }), code: 'KeyN' }, MOD_B, false), true);
  });

  it('matches the physical key on a non-Latin layout', () => {
    assert.equal(matchesShellShortcut({ ...press('b', { ctrlKey: true }), key: 'и' }, MOD_B, false), true);
  });

  it('matches the physical key when ⌥ changes the character', () => {
    // ⌥⌘B on a Mac reports `∫`
    assert.equal(matchesShellShortcut({ ...press('b', { metaKey: true, altKey: true }), key: '∫' }, { key: 'b', mod: true, alt: true }, true), true);
  });
});

describe('matchesShellShortcut: the single key (as before)', () => {
  it('matches the key without Ctrl, ⌘ or Alt', () => {
    assert.equal(matchesShellShortcut(press('['), SIDEBAR_SHORTCUT_KEY, true), true);
    assert.equal(matchesShellShortcut(press('['), SIDEBAR_SHORTCUT_KEY, false), true);
    assert.equal(matchesShellShortcut(press('[', { metaKey: true }), SIDEBAR_SHORTCUT_KEY, true), false);
    assert.equal(matchesShellShortcut(press('[', { ctrlKey: true }), SIDEBAR_SHORTCUT_KEY, false), false);
    assert.equal(matchesShellShortcut(press('[', { altKey: true }), SIDEBAR_SHORTCUT_KEY, false), false);
    assert.equal(matchesShellShortcut(press(']'), SIDEBAR_SHORTCUT_KEY, false), false);
  });
});

describe('shellShortcutKeyCaps and shellShortcutAriaKeys', () => {
  it('show ⌘ B on Apple systems and Ctrl B elsewhere', () => {
    assert.deepEqual(shellShortcutKeyCaps(MOD_B, true, LABELS), ['⌘', 'B']);
    assert.deepEqual(shellShortcutKeyCaps(MOD_B, false, LABELS), ['Strg', 'B']);
    assert.deepEqual(shellShortcutKeyCaps({ key: 'k', mod: true, shift: true, alt: true }, true, LABELS), ['⌥', '⇧', '⌘', 'K']);
    assert.deepEqual(shellShortcutKeyCaps({ key: 'k', mod: true, shift: true, alt: true }, false, LABELS), ['Strg', 'Alt', 'Umschalt', 'K']);
    assert.deepEqual(shellShortcutKeyCaps('[', false, LABELS), ['[']);
  });

  it('name the keys for assistive technology', () => {
    assert.equal(shellShortcutAriaKeys(MOD_B, true), 'Meta+B');
    assert.equal(shellShortcutAriaKeys(MOD_B, false), 'Control+B');
    assert.equal(shellShortcutAriaKeys({ key: 'b', mod: true, shift: true }, false), 'Control+Shift+B');
    assert.equal(shellShortcutAriaKeys('[', false), '[');
  });

  it('read Apple systems from the platform name', () => {
    assert.equal(isApplePlatformName('macOS'), true);
    assert.equal(isApplePlatformName('MacIntel'), true);
    assert.equal(isApplePlatformName('iPad'), true);
    assert.equal(isApplePlatformName('Win32'), false);
    assert.equal(isApplePlatformName('Linux x86_64'), false);
    assert.equal(isApplePlatformName(undefined), false);
  });
});

// a minimal DOM for the handler: elements answer `closest` for the tags and attributes of the ignored selector
class FakeElement {
  tagName: string;
  attributes: Record<string, string>;
  isContentEditable: boolean;
  parent: FakeElement | null;
  constructor(tagName: string, attributes: Record<string, string> = {}, parent: FakeElement | null = null) {
    this.tagName = tagName;
    this.attributes = attributes;
    this.isContentEditable = attributes.contenteditable === 'true' || attributes.contenteditable === '' || (parent?.isContentEditable ?? false);
    this.parent = parent;
  }
  matches(selector: string): boolean {
    return selector.split(',').some(part => {
      const simple = part.trim();
      if (simple === this.tagName) return true;
      const attribute = /^\[([a-z-]+)(?:="([^"]*)")?\]$/.exec(simple);
      if (!attribute) return false;
      const [, name, value] = attribute;
      return name in this.attributes && (value === undefined || this.attributes[name] === value);
    });
  }
  closest(selector: string): FakeElement | null {
    for (let element: FakeElement | null = this; element; element = element.parent) if (element.matches(selector)) return element;
    return null;
  }
}

const keyEvent = (key: string, target: FakeElement, modifiers: Partial<ShellShortcutKeyEvent> = {}) => {
  const event = { ...press(key, modifiers), target, repeat: false, defaultPrevented: false, prevented: false, preventDefault() {
    event.prevented = true;
  } };
  return event;
};

describe('createShellShortcutHandler', () => {
  const globals = globalThis as Record<string, unknown>;
  const saved = { Element: globals.Element, HTMLElement: globals.HTMLElement };
  before(() => {
    globals.Element = FakeElement;
    globals.HTMLElement = FakeElement;
  });
  after(() => {
    globals.Element = saved.Element;
    globals.HTMLElement = saved.HTMLElement;
  });

  const body = new FakeElement('body');
  const run = (shortcut: ShellShortcut, event: ReturnType<typeof keyEvent>, apple: boolean): number => {
    let presses = 0;
    createShellShortcutHandler(shortcut, () => presses++, { media: null, apple })(event as unknown as KeyboardEvent);
    return presses;
  };

  it('fires mod + B on the page with the platform key and prevents the default', () => {
    const event = keyEvent('b', body, { metaKey: true });
    assert.equal(run(MOD_B, event, true), 1);
    assert.equal(event.prevented, true);
    assert.equal(run(MOD_B, keyEvent('b', body, { ctrlKey: true }), false), 1);
    assert.equal(run(MOD_B, keyEvent('b', body, { ctrlKey: true }), true), 0);
  });

  it('keeps the single key working', () => {
    assert.equal(run('[', keyEvent('[', body), false), 1);
    assert.equal(run('[', keyEvent('[', body, { ctrlKey: true }), false), 0);
  });

  it('does not fire while typing in inputs, textareas or editable regions', () => {
    const input = new FakeElement('input', {}, body);
    const textarea = new FakeElement('textarea', {}, body);
    const editor = new FakeElement('div', { contenteditable: 'true' }, body);
    const insideEditor = new FakeElement('span', {}, editor);
    for (const target of [input, textarea, editor, insideEditor]) {
      assert.equal(run(MOD_B, keyEvent('b', target, { ctrlKey: true }), false), 0, target.tagName);
      assert.equal(run('[', keyEvent('[', target), false), 0, target.tagName);
    }
  });

  it('does not fire on auto-repeat or an event another handler took', () => {
    assert.equal(run(MOD_B, { ...keyEvent('b', body, { ctrlKey: true }), repeat: true }, false), 0);
    assert.equal(run(MOD_B, { ...keyEvent('b', body, { ctrlKey: true }), defaultPrevented: true }, false), 0);
  });
});

describe('shellShortcutList', () => {
  it('one shortcut, several, none', async () => {
    const { shellShortcutList } = await import('./shellShortcut.ts');
    assert.deepEqual(shellShortcutList('['), ['[']);
    assert.deepEqual(shellShortcutList({ key: 'b', mod: true }), [{ key: 'b', mod: true }]);
    assert.deepEqual(shellShortcutList(['[', { key: 'b', mod: true }]), ['[', { key: 'b', mod: true }]);
    assert.deepEqual(shellShortcutList(null), []);
  });
});
