// Where the focus goes when a package dialog has closed. Pure: no React, no Radix.

/** The part of a document the decision reads. */
export interface DialogFocusDocument {
  activeElement: unknown;
  body: unknown;
}

/**
 * Whether a closed dialog may return the focus to the element it came from: only while nothing else holds it (the
 * focus is on the body, or on an element no longer in the page, as the dialog's own fields are once it unmounted).
 * Focus that something else took while the dialog closed (an editor that inserted the dialog's answer, a field the
 * user clicked) stays where it is.
 */
export const isFocusFreeAfterDialogClose = (document: DialogFocusDocument | null | undefined): boolean => {
  if (!document) return true;
  const active = document.activeElement as { isConnected?: boolean } | null | undefined;
  if (!active || active === document.body) return true;
  return active.isConnected === false;
};
