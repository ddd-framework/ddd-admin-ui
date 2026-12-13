'use client';

// The ./files manager on a phone (360–390 px): the area's head with its write actions (New folder, Upload folder,
// Upload files), a host action and the small area actions must wrap, never widen the page. `?head=0`: the page frame
// without the area head. `?search=1`: the file search with a fixed answer (the head collapses while words are in).
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { createStaticFileManagerAdapter, FileManager, type FileSearchState } from '@mgamadeus/ddd-admin-ui/files';
import { useNextUrlStateAdapter } from '@mgamadeus/ddd-admin-ui/next';
import { showcaseFilesData } from '@mgamadeus/ddd-admin-ui/showcase';

const areas = [{ key: 'marketing', name: 'Marketing material of the whole team' }];
const hits = Array.from({ length: 8 }, (_, index) => ({
  file: { id: 500 + index, areaKey: 'marketing', folderId: 2, name: `2026-12-13 logo sketch ${index + 1}.pdf`, extension: 'pdf', family: 'PDF' as const, sizeBytes: 1000, scanStatus: 'CLEAN' as const },
  areaKey: 'marketing',
  areaName: 'Marketing material of the whole team',
  folderNames: ['Brand', 'Logos'],
  folderParam: '/Brand/Logos',
  rankClass: 'NAME_PREFIX',
  nameHighlights: [{ start: 11, length: 4 }],
}));
const searchState: FileSearchState = { places: { folder: { status: 'done', phase: 'complete', hits, count: 8 } } };
const useFileSearch = () => searchState;

export function FilesNarrowFixture() {
  const params = useSearchParams();
  const withHead = params.get('head') !== '0';
  const withSearch = params.get('search') === '1';
  const adapter = useMemo(() => createStaticFileManagerAdapter({ ...showcaseFilesData }), []);
  // the URL holds the folder and the search (`?folder=/Brand/Logos&sq=logo&sscope=folder`)
  const urlStateAdapter = useNextUrlStateAdapter({ listId: 'files-narrow', restore: false });
  return (
    <FileManager
      adapter={adapter}
      areas={areas}
      urlStateAdapter={urlStateAdapter}
      canWrite
      search={withSearch ? { useFileSearch, connectedDrives: true, storageKey: null } : undefined}
      defaultView="table"
      headerActions={<button type="button">Host action</button>}
      areaHead={
        withHead
          ? () => ({
              eyebrow: 'Drive · Library',
              facts: ['The shared folder of every admin', '56 files'],
              areaActions: (
                <>
                  <button type="button">Open in the provider</button>
                  <button type="button">Switch area</button>
                </>
              ),
            })
          : undefined
      }
    />
  );
}
