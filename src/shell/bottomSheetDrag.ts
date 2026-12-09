// The drag handle of the bottom sheet (`AppShell mobileMenuSide="bottom"`) as numbers: how far the sheet follows the
// pointer, and whether a release closes it. Pure (the sheet draws with it; the tests read it).

/** How far the sheet moves for a pointer that went `distance` px down (up does not lift it above its place). */
export const bottomSheetDragOffset = (distance: number): number => Math.max(0, distance);

/** A release closes the sheet when it was dragged down a third of its height, at most 96 px. */
export const shouldCloseBottomSheetAfterDrag = (distance: number, sheetHeight: number): boolean =>
  bottomSheetDragOffset(distance) >= Math.min(96, Math.max(1, sheetHeight) / 3);
