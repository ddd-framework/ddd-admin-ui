// Toasts stay usable while a modal dialog or sheet is open: Radix's modal layer turns the pointer events of everything
// outside it off and closes on a press outside. The toaster turns its own pointer events back on (`Toaster` of
// ./notify-sonner); the dialog and the sheet stay open when the press lands on a toast. Pure: no React, no DOM access
// beyond the event's target.

/**
 * The toast regions a modal dialog or sheet treats as part of the page above it: sonner's toaster and a host's own
 * region marked `data-toast-region` (which also needs `pointer-events: auto` while a modal is open).
 */
export const TOAST_REGION_SELECTOR = '[data-sonner-toaster], [data-toast-region]';

/** Whether an event's target lies inside a toast region. */
export const isInToastRegion = (target: EventTarget | null | undefined): boolean => {
  const element = target as { closest?: (selector: string) => unknown } | null | undefined;
  return typeof element?.closest === 'function' && element.closest(TOAST_REGION_SELECTOR) !== null;
};

/**
 * The `onInteractOutside` of a modal content: the host's handler first, then a press or focus inside a toast region
 * keeps the dialog open (the toast's action runs, the drawer behind it stays).
 */
export const keepOpenOnToastInteraction =
  <TEvent extends { target: EventTarget | null; preventDefault: () => void }>(handler?: (event: TEvent) => void) =>
  (event: TEvent): void => {
    handler?.(event);
    if (isInToastRegion(event.target)) event.preventDefault();
  };
