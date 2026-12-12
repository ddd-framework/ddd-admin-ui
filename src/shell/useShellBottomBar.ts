'use client';

import { type RefObject, useEffect, useState } from 'react';

import {
  BOTTOM_BAR_ATTRIBUTE,
  BOTTOM_BAR_COMPOSER_FOCUS_EVENT,
  BOTTOM_BAR_CSS_VARIABLES,
  type BottomBarState,
  bottomBarStateOf,
  isBottomBarComposerFocused,
  isVirtualKeyboardOpen,
  keyboardInsetOf,
  pixelsOf,
} from './bottomBarContract.ts';

const TEXT_ENTRY_SELECTOR = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

const isTextEntryFocused = (): boolean => document.activeElement instanceof Element && document.activeElement.closest(TEXT_ENTRY_SELECTOR) !== null;

/** The composer's reported focus (`setBottomBarComposerFocused`), following its event. */
const useComposerFocused = (enabled: boolean): boolean => {
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    setFocused(isBottomBarComposerFocused());
    const onFocus = (event: Event) => setFocused((event as CustomEvent<{ focused?: boolean }>).detail?.focused === true);
    document.addEventListener(BOTTOM_BAR_COMPOSER_FOCUS_EVENT, onFocus);
    return () => {
      document.removeEventListener(BOTTOM_BAR_COMPOSER_FOCUS_EVENT, onFocus);
      setFocused(false);
    };
  }, [enabled]);
  return focused;
};

/** Whether the on-screen keyboard is up; publishes its height as `--ddd-keyboard-inset` on `<body>` while `enabled`. */
const useKeyboardInset = (enabled: boolean): boolean => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const body = document.body;
    const viewport = window.visualViewport;
    const measure = () => {
      const inset = viewport ? keyboardInsetOf(window.innerHeight, viewport.height, viewport.offsetTop) : 0;
      body.style.setProperty(BOTTOM_BAR_CSS_VARIABLES.keyboardInset, pixelsOf(inset));
      setOpen(
        isVirtualKeyboardOpen({
          inset,
          hasVisualViewport: viewport !== null && viewport !== undefined,
          textEntryFocused: isTextEntryFocused(),
          coarsePointer: window.matchMedia?.('(pointer: coarse)').matches === true,
        })
      );
    };
    measure();
    viewport?.addEventListener('resize', measure);
    viewport?.addEventListener('scroll', measure);
    // without a visual viewport only the focus tells, and it moves without a resize
    document.addEventListener('focusin', measure);
    document.addEventListener('focusout', measure);
    return () => {
      viewport?.removeEventListener('resize', measure);
      viewport?.removeEventListener('scroll', measure);
      document.removeEventListener('focusin', measure);
      document.removeEventListener('focusout', measure);
      body.style.removeProperty(BOTTOM_BAR_CSS_VARIABLES.keyboardInset);
      setOpen(false);
    };
  }, [enabled]);
  return open;
};

export interface ShellBottomBarContractOptions {
  /** The shell has a bottom bar (`AppShell bottomBar`): the keyboard inset and the pill width are published. */
  enabled: boolean;
  /** The bar is shown (a phone): the body attribute is written. */
  shown: boolean;
  /** The menu pill's slot (its width is published while shown, `0px` otherwise). */
  pillRef: RefObject<HTMLElement | null>;
  /** A shell overlay is open (the menu sheet): the state is `other`, the bar and a composer band step aside. */
  overlayOpen?: boolean;
}

/**
 * The shell's side of the bottom bar contract (`bottomBarContract.ts`): while `enabled` it publishes the on-screen
 * keyboard's height and the pill's width on `<body>`; while also `shown` it writes `data-ddd-bottom-bar` (`rest`,
 * `composer` while a composer reports its focus, `other` while another field has the keyboard or a shell overlay is
 * open). Everything is removed
 * when the bar goes. Returns the state.
 */
export const useShellBottomBarContract = ({ enabled, shown, pillRef, overlayOpen = false }: ShellBottomBarContractOptions): BottomBarState | null => {
  const composerFocused = useComposerFocused(enabled);
  const keyboardOpen = useKeyboardInset(enabled);
  const state = enabled && shown ? bottomBarStateOf({ composerFocused, keyboardOpen, overlayOpen }) : null;

  useEffect(() => {
    const body = document.body;
    if (state === null) {
      body.removeAttribute(BOTTOM_BAR_ATTRIBUTE);
      return;
    }
    body.setAttribute(BOTTOM_BAR_ATTRIBUTE, state);
  }, [state]);
  useEffect(() => () => document.body.removeAttribute(BOTTOM_BAR_ATTRIBUTE), []);

  // the pill's width: measured while the bar rests, 0px while the pill is hidden (composer, other, wider screens)
  const pillShown = state === 'rest';
  useEffect(() => {
    if (!enabled) return;
    const body = document.body;
    const pill = pillRef.current;
    const publish = () => body.style.setProperty(BOTTOM_BAR_CSS_VARIABLES.menuWidth, pixelsOf(pillShown && pill ? pill.offsetWidth : 0));
    publish();
    if (!pill || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(publish);
    observer.observe(pill);
    return () => observer.disconnect();
  }, [enabled, pillShown, pillRef]);
  useEffect(() => {
    if (!enabled) return;
    return () => {
      document.body.style.removeProperty(BOTTOM_BAR_CSS_VARIABLES.menuWidth);
    };
  }, [enabled]);

  return state;
};

/**
 * Publishes `--ddd-content-inset-left` on `<body>`: the sidebar's current width (the column, the rail, `0px` while it is
 * hidden on a phone), following its width animation. Removed on unmount.
 */
export const useContentInsetPublisher = (sidebarRef: RefObject<HTMLElement | null>): void => {
  useEffect(() => {
    const body = document.body;
    const sidebar = sidebarRef.current;
    const publish = () => body.style.setProperty(BOTTOM_BAR_CSS_VARIABLES.contentInsetLeft, pixelsOf(sidebar ? sidebar.getBoundingClientRect().width : 0));
    publish();
    const observer = sidebar && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(publish) : null;
    if (sidebar) observer?.observe(sidebar);
    // a sidebar hidden by a media query reports no resize of its own on every engine: follow the window too
    window.addEventListener('resize', publish);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', publish);
      body.style.removeProperty(BOTTOM_BAR_CSS_VARIABLES.contentInsetLeft);
    };
  }, [sidebarRef]);
};
