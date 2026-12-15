// The preview column of the file search (FileSearch): its classes apart, so the tests read them without React.

/**
 * The clickable parts of the preview: the picture and the name open the file's details (its drawer in its folder,
 * `onOpenHit(hit, 'open')`), the place path its folder (`onOpenHit(hit, 'folder')`). Real buttons, reached by Tab, with
 * the focus ring of the manager's controls.
 */
export const FILE_SEARCH_PREVIEW_LINK_CLASS = 'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none';
