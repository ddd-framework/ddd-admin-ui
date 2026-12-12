// The phone bottom bar's public contract with whatever else sits at the bottom of the window (the agent's composer band
// of @mgamadeus/ddd-agents, a host's own bar): one attribute and four custom properties on `<body>`, one body class
// that hides the bar, and one helper with which a composer reports its focus. The shell (`AppShell bottomBar`) writes the
// attribute and the measured properties; a composer reads them in CSS. Pure apart from `setBottomBarComposerFocused`,
// which touches `document` (and does nothing on the server).

/** The `<body>` attribute the shell writes while its phone bottom bar is shown (absent: no bottom bar). */
export const BOTTOM_BAR_ATTRIBUTE = 'data-ddd-bottom-bar';

/**
 * The values of `BOTTOM_BAR_ATTRIBUTE`: `rest` the bar with the menu pill; `composer` a composer has the focus (the pill
 * leaves, the composer takes the row above the keyboard); `other` another text field has the on-screen keyboard (the
 * bar and the composer band hide; also while a shell overlay, the menu sheet, is open).
 */
export const BOTTOM_BAR_STATES = { rest: 'rest', composer: 'composer', other: 'other' } as const;

/** One value of `BOTTOM_BAR_ATTRIBUTE`. */
export type BottomBarState = (typeof BOTTOM_BAR_STATES)[keyof typeof BOTTOM_BAR_STATES];

/**
 * The custom properties on `<body>`: `menuWidth` the menu pill's width (`0px` while it is hidden), `contentInsetLeft`
 * the sidebar's or rail's current width on desktop and tablet (`0px` on a phone; the inline-start side), `keyboardInset`
 * the on-screen keyboard's height (`0px` without one), `lift` set by the host to raise the bar over its own bottom
 * chrome (read with a `0px` fallback, never written by the shell), `composerBandHeight` written by a composer: the room
 * its band takes at the window's bottom, kept free at the end of the shell's content (read with a `0px` fallback).
 */
export const BOTTOM_BAR_CSS_VARIABLES = {
  menuWidth: '--ddd-bottom-bar-menu-width',
  contentInsetLeft: '--ddd-content-inset-left',
  keyboardInset: '--ddd-keyboard-inset',
  lift: '--ddd-bottom-bar-lift',
  composerBandHeight: '--ddd-composer-band-height',
} as const;

/** A `<body>` class that hides the bottom bar and the composer band like `other` (an agent's modal window is open). */
export const BOTTOM_BAR_HIDING_BODY_CLASS = 'agent-modal-open';

/** The event `setBottomBarComposerFocused` dispatches on `document` (`detail.focused`); the shell listens to it. */
export const BOTTOM_BAR_COMPOSER_FOCUS_EVENT = 'ddd-bottom-bar-composer-focus';

/** The visual viewport shorter than the layout viewport by more than this: the on-screen keyboard is up. */
export const VIRTUAL_KEYBOARD_MIN_INSET_PX = 120;

/** The composer's last reported focus (read by a shell that mounts later). */
let composerFocused = false;

/** Whether a composer reported its focus last (`setBottomBarComposerFocused(true)` without a later `false`). */
export const isBottomBarComposerFocused = (): boolean => composerFocused;

/**
 * A composer reports its focus: `true` when its input takes the focus, `false` when the focus leaves it. While a bottom
 * bar is shown the attribute turns `composer` at once; the shell then keeps it (`rest` / `other` again after `false`).
 * Without a bottom bar (no attribute) nothing is written. Safe on the server and without a shell.
 */
export const setBottomBarComposerFocused = (focused: boolean): void => {
  composerFocused = focused;
  if (typeof document === 'undefined') return;
  const body = document.body;
  if (focused && body?.hasAttribute(BOTTOM_BAR_ATTRIBUTE)) body.setAttribute(BOTTOM_BAR_ATTRIBUTE, BOTTOM_BAR_STATES.composer);
  document.dispatchEvent(new CustomEvent(BOTTOM_BAR_COMPOSER_FOCUS_EVENT, { detail: { focused } }));
};

/**
 * The bar's state: an open shell overlay (the menu sheet) is `other`, then a focused composer wins, then an open keyboard
 * (another field) is `other`, else `rest`.
 */
export const bottomBarStateOf = ({
  composerFocused: focused,
  keyboardOpen,
  overlayOpen = false,
}: {
  composerFocused: boolean;
  keyboardOpen: boolean;
  overlayOpen?: boolean;
}): BottomBarState =>
  overlayOpen ? BOTTOM_BAR_STATES.other : focused ? BOTTOM_BAR_STATES.composer : keyboardOpen ? BOTTOM_BAR_STATES.other : BOTTOM_BAR_STATES.rest;

/** How far the on-screen keyboard covers the layout viewport's bottom (whole pixels, never below 0). */
export const keyboardInsetOf = (innerHeight: number, visualViewportHeight: number, visualViewportOffsetTop: number): number =>
  Math.max(0, Math.round(innerHeight - visualViewportHeight - visualViewportOffsetTop));

/**
 * Whether the on-screen keyboard is up: with a visual viewport, the inset is over `VIRTUAL_KEYBOARD_MIN_INSET_PX`;
 * without one, a focused text field on a coarse pointer counts.
 */
export const isVirtualKeyboardOpen = ({
  inset,
  hasVisualViewport,
  textEntryFocused,
  coarsePointer,
}: {
  inset: number;
  hasVisualViewport: boolean;
  textEntryFocused: boolean;
  coarsePointer: boolean;
}): boolean => (hasVisualViewport ? inset > VIRTUAL_KEYBOARD_MIN_INSET_PX : textEntryFocused && coarsePointer);

/** A pixel length as a CSS value (`0px` for nothing). */
export const pixelsOf = (value: number): string => `${Math.max(0, Math.round(value))}px`;
