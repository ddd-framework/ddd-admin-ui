// The preview column of the file search (FileSearch): its classes apart, so the tests read them without React.

/**
 * The clickable parts of the preview: the picture and the name open the file's details (its drawer in its folder,
 * `onOpenHit(hit, 'open')`), the place path its folder (`onOpenHit(hit, 'folder')`). Real buttons, reached by Tab, with
 * the focus ring of the manager's controls.
 */
export const FILE_SEARCH_PREVIEW_LINK_CLASS = 'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * The preview column beside the hits (list and tile view), from `lg`. Its sticky place is the rule
 * `[data-file-search-preview-column]` of `components.css`: below the page chrome (`--file-search-preview-top`, default
 * `--nav-h` + 1rem), its own scroll when taller than the window, its end above the host's bar at the window's foot
 * (`--file-search-preview-bottom-inset`, default 1rem + the larger of `--floating-foot-inset` and
 * `--ddd-composer-band-height` + the safe area).
 */
export const FILE_SEARCH_PREVIEW_COLUMN_CLASS = 'surface hidden w-[400px] shrink-0 flex-col rounded-(--surface-radius,1.5rem) p-4 lg:flex';

/** The custom properties a host sets to place the preview column (both optional). */
export const FILE_SEARCH_PREVIEW_CSS_VARIABLES = {
  top: '--file-search-preview-top',
  bottomInset: '--file-search-preview-bottom-inset',
} as const;
