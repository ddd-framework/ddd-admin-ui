// The upload actions of the file manager ("Upload folder", "Upload files"), as data: which are offered and which are
// off. One list for every place that shows them — the page actions, the area head, the empty folder — so the layouts
// cannot drift apart. Pure: no React, no storage.

/** An upload action of the manager. */
export type FileUploadActionKey = 'uploadFolder' | 'uploadFiles';

export interface FileUploadAction {
  key: FileUploadActionKey;
  /** Shown, but off (no upload here, or no folder can go deeper here). */
  disabled: boolean;
}

export interface FileUploadActionsState {
  /** Files may be uploaded into the open place now (write right, writes on, area on, not the trash). */
  canUploadHere: boolean;
  /**
   * Folders can be created where the upload goes: not a link tab, not a filtered (flat) list, the host creates
   * folders. Without it "Upload folder" is not offered.
   */
  canCreateFoldersHere: boolean;
  /** The open folder sits at the deepest level allowed (`maxFolderDepth`): a picked folder would go deeper. */
  atMaxFolderDepth: boolean;
}

/**
 * The upload actions in their order (the main action last): "Upload folder" only where folders can be created,
 * "Upload files" always. The intake (`addIntake`) refuses the same cases again for a drop and a paste.
 */
export const fileUploadActionsOf = ({ canUploadHere, canCreateFoldersHere, atMaxFolderDepth }: FileUploadActionsState): FileUploadAction[] => {
  const actions: FileUploadAction[] = [];
  if (canCreateFoldersHere) actions.push({ key: 'uploadFolder', disabled: !canUploadHere || atMaxFolderDepth });
  actions.push({ key: 'uploadFiles', disabled: !canUploadHere });
  return actions;
};
