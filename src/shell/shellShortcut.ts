// The shell's keyboard shortcut as data: a single key (`[`, the default) or a combination with the platform's
// command key (`{ key: 'b', mod: true }`: ⌘B on Apple systems, Ctrl+B elsewhere), its match against a key event, its key
// caps and its `aria-keyshortcuts` value. Pure: no React, no DOM beyond the event's fields; the platform is passed in.

/** A key with modifiers: `mod` is ⌘ on Apple systems and Ctrl elsewhere; `shift` and `alt` (⌥ on Apple systems) are optional. */
export interface ShellShortcutCombination {
  /** The key as `KeyboardEvent.key` names it (`'b'`, `'['`, `'ArrowLeft'`); a letter matches in either case. */
  key: string;
  mod?: boolean;
  shift?: boolean;
  alt?: boolean;
}

/** A single key without Ctrl / ⌘ / Alt (`'['`, the default) or a combination (`{ key: 'b', mod: true }`). */
export type ShellShortcut = string | ShellShortcutCombination;

/** One shortcut, or several that all do the same (`['[', { key: 'b', mod: true }]`; the first is the one shown). */
export type ShellShortcuts = ShellShortcut | readonly ShellShortcut[];

/** The shortcuts of a `ShellShortcuts` value as a list (an empty list for `null`). */
export const shellShortcutList = (shortcuts: ShellShortcuts | null | undefined): readonly ShellShortcut[] =>
  shortcuts === null || shortcuts === undefined ? [] : typeof shortcuts === 'string' || !Array.isArray(shortcuts) ? [shortcuts as ShellShortcut] : shortcuts;

/** The texts of the modifier key caps outside Apple systems (translated by the caller). */
export interface ShellShortcutModifierLabels {
  ctrl: string;
  shift: string;
  alt: string;
}

/** The fields of a key event the match reads. */
export interface ShellShortcutKeyEvent {
  key: string;
  code?: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

/** Whether a platform name (`navigator.userAgentData.platform`, `navigator.platform`, a user agent) is an Apple system. */
export const isApplePlatformName = (platform: string | null | undefined): boolean => /mac|iphone|ipad|ipod/i.test(platform ?? '');

/** Whether this browser runs on an Apple system (`false` on the server). */
export const detectApplePlatform = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const data = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  return isApplePlatformName(data?.platform || navigator.platform || navigator.userAgent);
};

const isSingleLetterOrDigit = (key: string): boolean => /^[a-z0-9]$/i.test(key);

// the physical key of a letter or digit: ⌥ changes `event.key` on Apple systems (⌥B is ∫), a non-Latin layout too.
// Read only when the layout produced no Latin letter or digit: on Dvorak the physical B key types X, and Ctrl+X there
// must stay Cut, not the shortcut.
const codeOf = (key: string): string | null =>
  /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : /^[0-9]$/.test(key) ? `Digit${key}` : null;

/**
 * Whether a key event is the shortcut. A single key (a string): `event.key` exactly, without Ctrl, ⌘ or Alt (Shift is not
 * read). A combination: the key (a letter in either case, or its physical key when the layout typed no Latin letter or
 * digit, as with ⌥ on Apple systems or a Cyrillic layout) and exactly the asked
 * modifiers — `mod` is ⌘ without Ctrl on Apple systems and Ctrl without ⌘ elsewhere.
 */
export const matchesShellShortcut = (event: ShellShortcutKeyEvent, shortcut: ShellShortcut, apple: boolean): boolean => {
  if (typeof shortcut === 'string') return event.key === shortcut && !event.metaKey && !event.ctrlKey && !event.altKey;
  const { key, mod = false, shift = false, alt = false } = shortcut;
  const sameKey =
    event.key === key ||
    (isSingleLetterOrDigit(key) && event.key.toLowerCase() === key.toLowerCase()) ||
    (codeOf(key) !== null && !isSingleLetterOrDigit(event.key) && event.code === codeOf(key));
  if (!sameKey) return false;
  const modPressed = apple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  const noCommandKey = !event.metaKey && !event.ctrlKey;
  return (mod ? modPressed : noCommandKey) && event.shiftKey === shift && event.altKey === alt;
};

const keyCapOf = (key: string): string => (key.length === 1 ? key.toUpperCase() : key);

/**
 * The key caps of a shortcut, in reading order: `['[']`; `['⌘', 'B']` on Apple systems (`⌥`, `⇧` before `⌘`) and
 * `['Ctrl', 'B']` elsewhere (`Alt`, `Shift` after `Ctrl`, texts from `labels`). A letter is shown in capitals.
 */
export const shellShortcutKeyCaps = (shortcut: ShellShortcut, apple: boolean, labels: ShellShortcutModifierLabels): string[] => {
  if (typeof shortcut === 'string') return [shortcut];
  const { key, mod = false, shift = false, alt = false } = shortcut;
  if (apple) return [...(alt ? ['⌥'] : []), ...(shift ? ['⇧'] : []), ...(mod ? ['⌘'] : []), keyCapOf(key)];
  return [...(mod ? [labels.ctrl] : []), ...(alt ? [labels.alt] : []), ...(shift ? [labels.shift] : []), keyCapOf(key)];
};

/** The `aria-keyshortcuts` value: the key itself for a single key, `Meta+B` / `Control+B` (with `Alt+`, `Shift+`) for a combination. */
export const shellShortcutAriaKeys = (shortcut: ShellShortcut, apple: boolean): string => {
  if (typeof shortcut === 'string') return shortcut;
  const { key, mod = false, shift = false, alt = false } = shortcut;
  return [...(mod ? [apple ? 'Meta' : 'Control'] : []), ...(alt ? ['Alt'] : []), ...(shift ? ['Shift'] : []), keyCapOf(key)].join('+');
};
