'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

import { detectApplePlatform, matchesShellShortcut, type ShellShortcut, type ShellShortcuts, shellShortcutList } from './shellShortcut.ts';

/** The key that collapses / expands the desktop sidebar (⌘B is bold in text editors). */
export const SIDEBAR_SHORTCUT_KEY = '[';

/** The desktop breakpoint of the shell (`lg`): the sidebar column shows from here, the mobile menu below. */
export const SHELL_DESKTOP_QUERY = '(min-width: 64rem)';

/** Where a key press belongs to typing or to an open layer (the column behind a dialog or menu must not move). */
export const SHELL_SHORTCUT_IGNORED_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="combobox"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

const isIgnoredTarget = (target: EventTarget | null, extraSelector?: string): boolean =>
  typeof Element !== 'undefined' &&
  target instanceof Element &&
  ((target instanceof HTMLElement && target.isContentEditable) ||
    target.closest(extraSelector ? `${SHELL_SHORTCUT_IGNORED_SELECTOR}, ${extraSelector}` : SHELL_SHORTCUT_IGNORED_SELECTOR) !== null);

export interface ShellShortcutOptions {
  /** The media query the shortcut works under (default `SHELL_DESKTOP_QUERY`); `null`: at every width. */
  media?: string | null;
  /** More places where the key is ignored (a selector added to the built-in typing and layer selector). */
  ignoreSelector?: string;
}

/** The options of `createShellShortcutHandler`: those of the hook, and the platform (default: read per key press). */
export interface ShellShortcutHandlerOptions extends ShellShortcutOptions {
  /** `true`: `mod` is ⌘; `false`: Ctrl; absent: read from the browser on each key press. */
  apple?: boolean;
}

/**
 * The `keydown` listener of `useShellShortcut`, without React: calls `onPress` when the event is `shortcut`, not on
 * auto-repeat, not when another handler already took it, not while typing (inputs, textareas, selects, editable
 * regions) or inside an open dialog or menu, and only under `media` (default `SHELL_DESKTOP_QUERY`; `null`: every
 * width). Prevents the default when it acts.
 */
export const createShellShortcutHandler = (
  shortcut: ShellShortcut,
  onPress: () => void,
  options: ShellShortcutHandlerOptions = {}
): ((event: KeyboardEvent) => void) => {
  const media = options.media === undefined ? SHELL_DESKTOP_QUERY : options.media;
  const { ignoreSelector, apple } = options;
  return (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return;
    if (!matchesShellShortcut(event, shortcut, apple ?? detectApplePlatform())) return;
    if (isIgnoredTarget(event.target, ignoreSelector)) return;
    if (media !== null && !window.matchMedia(media).matches) return;
    event.preventDefault();
    onPress();
  };
};

/**
 * A shortcut on `document` for the desktop shell: a single key without a modifier (`'['`) or a combination with the
 * platform's command key (`{ key: 'b', mod: true }`: ⌘B on Apple systems, Ctrl+B elsewhere; `shift`, `alt` optional).
 * Calls `onPress`, ignored while typing (inputs, textareas, selects, editable regions), inside an open dialog or menu,
 * on auto-repeat, when another handler already took the event, and below the desktop breakpoint (the sidebar is not
 * shown there). `null` turns it off. Prevents the default when it acts. `options`: another media query (`media`, `null`:
 * every width) and more ignored places (`ignoreSelector`).
 */
export const useShellShortcut = (shortcut: ShellShortcuts | null, onPress: () => void, options: ShellShortcutOptions = {}): void => {
  const { media, ignoreSelector } = options;
  // the latest callback without re-subscribing on every render
  const onPressRef = useRef(onPress);
  useEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);
  // a combination written inline is a new object on every render: subscribe by its content
  const shortcutKey = shortcut === null ? null : JSON.stringify(shellShortcutList(shortcut));

  useEffect(() => {
    if (shortcutKey === null) return;
    const handlers = (JSON.parse(shortcutKey) as ShellShortcut[]).map(one =>
      createShellShortcutHandler(one, () => onPressRef.current(), { media, ignoreSelector })
    );
    for (const handleKeyDown of handlers) document.addEventListener('keydown', handleKeyDown);
    return () => {
      for (const handleKeyDown of handlers) document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcutKey, media, ignoreSelector]);
};

const subscribeToNothing = () => () => {};

/**
 * Whether the browser runs on an Apple system, for showing ⌘ instead of Ctrl: `false` on the server and while hydrating
 * (the server HTML shows Ctrl), the browser's answer right after.
 */
export const useApplePlatform = (): boolean => useSyncExternalStore(subscribeToNothing, detectApplePlatform, () => false);
