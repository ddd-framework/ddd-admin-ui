/**
 * The two looks of the file viewer's head (`FileViewerProps.headerVariant`):
 *  - `row` (default): a compact row — small icon, name and facts, the version choice, Edit and Download as labelled
 *    buttons, then the host's `actions`; it wraps on a narrow surface.
 *  - `title`: a card head — a large name over one facts line, Edit and Download as icon buttons with a tooltip, then the
 *    host's `actions`, and a ⋯ menu with the version choice and the host's `menuActions`; it never wraps, the name
 *    truncates.
 */
export type FileViewerHeaderVariant = 'row' | 'title';

export interface FileViewerHeadInput {
  variant: FileViewerHeaderVariant;
  /** Versions the reader may open. */
  versionCount: number;
  /** The host passed `menuActions`. */
  hasMenuActions: boolean;
  /** A text edit is open: no version may be chosen meanwhile. */
  isEditing: boolean;
}

export interface FileViewerHeadLayout {
  /** The version choice as its own select in the head (`row`). */
  showsVersionSelect: boolean;
  /** The ⋯ menu (`title`, when it has something to offer). */
  showsMenu: boolean;
  /** The version choice inside the ⋯ menu (`title`). */
  showsVersionsInMenu: boolean;
  /** Edit and Download as icon buttons with a tooltip instead of labelled buttons. */
  usesIconButtons: boolean;
}

/** What the head shows for a variant: the version choice moves into the ⋯ menu of the `title` head. */
export const fileViewerHeadLayoutOf = ({ variant, versionCount, hasMenuActions, isEditing }: FileViewerHeadInput): FileViewerHeadLayout => {
  const offersVersions = versionCount > 1 && !isEditing;
  if (variant === 'title') {
    return { showsVersionSelect: false, showsMenu: offersVersions || hasMenuActions, showsVersionsInMenu: offersVersions, usesIconButtons: true };
  }
  return { showsVersionSelect: offersVersions, showsMenu: false, showsVersionsInMenu: false, usesIconButtons: false };
};
