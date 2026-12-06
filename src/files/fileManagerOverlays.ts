// What lies over the file manager and takes the keys and pastes for itself: a dialog, an alert dialog, a menu. One
// selector for every keyboard and paste guard of the manager.

/** A dialog, an alert dialog or a menu: while it has the focus, the manager's keys and pastes stay out. */
export const FILE_MANAGER_OVERLAY_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="menu"]';

/** The overlay an element sits in, `null` = none. */
export const overlayOf = (element: Pick<Element, 'closest'> | null | undefined): Element | null =>
  element?.closest(FILE_MANAGER_OVERLAY_SELECTOR) ?? null;

/**
 * A paste is meant for the manager when the focus sits in the same overlay as the manager: none (the page), or the
 * dialog the manager itself is shown in. A focus in a dialog, alert dialog or menu over the manager keeps the paste.
 */
export const pasteReachesFileManager = (active: Pick<Element, 'closest'> | null | undefined, region: Pick<Element, 'closest'>): boolean =>
  overlayOf(active) === overlayOf(region);
