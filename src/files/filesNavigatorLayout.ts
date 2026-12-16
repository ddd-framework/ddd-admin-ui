// The place navigator column of the file manager (FileManager with `navigator`): its classes apart, so the tests read
// them without React.

/**
 * The navigator column (board DS-11) from `md`: 272 px, the surface corner. It carries `data-files-navigator` (the
 * public styling hook); its value says how it is placed: `sticky` on a page that scrolls, `fill` in a page-fill
 * manager (as tall as the page body, nothing sticks). The sticky place is the rule `[data-files-navigator='sticky']`
 * of `components.css`: below the page chrome (`--nav-h` + 0.75rem), its foot above the host's bar at the window's foot
 * (`--files-navigator-bottom-inset`, default 0.75rem + the larger of `--floating-foot-inset` and
 * `--ddd-composer-band-height` + the safe area). The place list scrolls inside the column, Trash and the navigator's
 * `bottom` stay at its foot.
 */
export const FILES_NAVIGATOR_COLUMN_CLASS = 'w-[272px] rounded-(--surface-radius)';

/** The `data-files-navigator` values: how the column is placed. */
export const FILES_NAVIGATOR_PLACEMENTS = {
  sticky: 'sticky',
  fill: 'fill',
} as const;

export type FilesNavigatorPlacement = (typeof FILES_NAVIGATOR_PLACEMENTS)[keyof typeof FILES_NAVIGATOR_PLACEMENTS];

/** The custom property a host sets to keep the navigator's foot above its own bar at the window's foot (optional). */
export const FILES_NAVIGATOR_CSS_VARIABLES = {
  bottomInset: '--files-navigator-bottom-inset',
} as const;
