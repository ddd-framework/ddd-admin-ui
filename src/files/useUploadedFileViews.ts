'use client';

import { useEffect, useMemo, useState } from 'react';

import type { FileView } from './fileView.ts';
import { mergeUploadedFileViews, NO_UPLOADED_FILE_VIEWS, type UploadedFileViews } from './uploadedFileStates.ts';
import type { UploadItem } from './useFileUploadQueue.ts';

/**
 * The uploaded files of the tray as the list shows them (`listedFiles`: the rows of the open list, refreshed by the
 * adapter's own polling while files are checked; no polling of its own). A file of another folder keeps its last view.
 */
export const useUploadedFileViews = (items: readonly UploadItem[], listedFiles: readonly FileView[] | undefined): UploadedFileViews => {
  const uploadedFileIdsText = items
    .filter(item => item.status === 'done' && item.result)
    .map(item => String(item.result?.id))
    .join('\n');
  const uploadedFileIds = useMemo(() => (uploadedFileIdsText === '' ? [] : uploadedFileIdsText.split('\n')), [uploadedFileIdsText]);
  const [views, setViews] = useState<UploadedFileViews>(NO_UPLOADED_FILE_VIEWS);
  useEffect(() => {
    setViews(previous => mergeUploadedFileViews(previous, uploadedFileIds, listedFiles));
  }, [uploadedFileIds, listedFiles]);
  return views;
};
