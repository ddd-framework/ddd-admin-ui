'use client';

import { FolderPlus, Upload } from 'lucide-react';

import { FileAreaHeader } from '../../files/FileAreaHeader.tsx';
import type { FileAreaSearchState } from '../../files/FileAreaSearchResults.tsx';
import { FileFamilyIcon } from '../../files/FileFamilyIcon.tsx';
import { FileManager } from '../../files/FileManager.tsx';
import { FilePicker } from '../../files/FilePicker.tsx';
import { acceptsImageFiles } from '../../files/filePicking.ts';
import { FileViewer } from '../../files/FileViewer.tsx';
import { FILE_FAMILIES, type FileAreaGroupView, type FileAreaRefView, type FileAreaSectionView } from '../../files/fileView.ts';
import { QuotaPill } from '../../files/QuotaPill.tsx';
import { createStaticFileManagerAdapter } from '../../files/staticFileManagerAdapter.ts';
import { showcaseFilesData } from '../filesFixtures.ts';
import { Button } from '../../primitives/button.tsx';
import { Sample } from './PrimitivesShowcase.tsx';

const adapter = createStaticFileManagerAdapter({
  ...showcaseFilesData,
  capabilities: undefined,
});
const areas = [{ key: 'marketing', name: 'Marketing' }];

// the navigator sample: own spaces and two connected drives, one of them expired
const navigatorSections: FileAreaSectionView[] = [
  { key: 'own', label: 'Ours' },
  { key: 'connected', label: 'Connected drives' },
];
const navigatorGroups: FileAreaGroupView[] = [
  { key: 'connection-1', label: 'Google Drive', detail: 'alex@example.org', kind: 'connection', sectionKey: 'connected' },
  { key: 'connection-2', label: 'Google Drive', detail: 'sam@example.org', kind: 'connection', sectionKey: 'connected', status: 'warning', statusLabel: 'Expired' },
];
const navigatorAreas: FileAreaRefView[] = [
  { key: 'marketing', name: 'Marketing', sectionKey: 'own', pinned: true, iconKind: 'library' },
  { key: 'offers', name: 'Offers', detail: 'Shared drive', sectionKey: 'connected', groupKey: 'connection-1', iconKind: 'sharedDrive' },
  { key: 'contracts', name: 'Contracts', detail: 'Folder', sectionKey: 'connected', groupKey: 'connection-2', iconKind: 'folder', status: 'warning', statusLabel: 'Expired' },
];
const searchState: FileAreaSearchState = {
  groups: [
    {
      areaKey: 'marketing',
      name: 'Marketing',
      origin: 'Ours',
      iconKind: 'library',
      status: 'done',
      hits: [{ file: showcaseFilesData.files[0]!, folderPath: '', folderParam: '/' }],
      hasMore: false,
    },
    { areaKey: 'offers', name: 'Offers', origin: 'Google Drive · alex@example.org', iconKind: 'sharedDrive', status: 'searching', hits: [], hasMore: false },
    {
      areaKey: 'contracts',
      name: 'Contracts',
      origin: 'Google Drive · sam@example.org',
      iconKind: 'folder',
      status: 'unavailable',
      hits: [],
      hasMore: false,
      note: 'The connection has expired; nothing was searched here.',
      action: { label: 'Reconnect', href: '#reconnect' },
    },
  ],
};
const useShowcaseAreaSearch = () => searchState;

// the area head with two main actions: at full width they share the title's row, in a narrow column they wrap below
const areaHeaderSample = (
  <FileAreaHeader
    tile={{ kind: 'library' }}
    eyebrow="Drive · Library"
    title="Library"
    facts={['Templates and material for every admin', <b key="count">44 files</b>]}
    actions={
      <>
        <Button type="button" variant="secondary">
          <FolderPlus />
          New folder
        </Button>
        <Button type="button" variant="cta">
          <Upload />
          Upload files
        </Button>
      </>
    }
  />
);

/** The `./files` section: the file manager and the file viewer on sample payloads (writes are refused), the icons and the quota pill. */
export const FilesShowcase = () => (
  <div className="space-y-10">
    <Sample title="FileManager (createStaticFileManagerAdapter, variant embedded)">
      <div className="w-full">
        <FileManager adapter={adapter} areas={areas} variant="embedded" defaultView="table" />
      </div>
    </Sample>
    <Sample title="FileManager with a navigator, an overview and a search over every area (areaSearch: type to see the groups)">
      <div className="w-full">
        <FileManager
          adapter={adapter}
          areas={navigatorAreas}
          variant="embedded"
          defaultView="table"
          navigator={{ sections: navigatorSections, groups: navigatorGroups }}
          renderOverview={({ onSelectArea }) => (
            <div className="grid gap-3 sm:grid-cols-3">
              {navigatorAreas.map(area => (
                <button key={area.key} type="button" onClick={() => onSelectArea(area.key)} className="surface rounded-xl p-4 text-left text-[13px] font-semibold">
                  {area.name}
                </button>
              ))}
            </div>
          )}
          areaSearch={{
            scopes: [
              { key: 'all', label: 'All places' },
              { key: 'own', label: 'Ours' },
              { key: 'connected', label: 'Connected drives' },
            ],
            useAreaSearch: useShowcaseAreaSearch,
          }}
        />
      </div>
    </Sample>
    <Sample title="FileAreaHeader at full width and in a narrow column (the actions wrap below, the title truncates)">
      <div className="w-full space-y-6">
        {areaHeaderSample}
        <div className="w-full max-w-[22rem] rounded-xl border p-3">{areaHeaderSample}</div>
      </div>
    </Sample>
    <Sample title="FilePicker (one picture, the panel of FilePickerDialog and of a media picker tab)">
      <div className="flex h-96 w-full flex-col rounded-lg border">
        <FilePicker
          adapter={adapter}
          areas={areas}
          areaKey="marketing"
          onAreaKeyChange={() => undefined}
          accept={acceptsImageFiles}
          acceptHint="Only pictures can be picked."
          confirmLabel="Use this picture"
          onConfirm={() => undefined}
        />
      </div>
    </Sample>
    <Sample title="FileViewer (one file on a wide surface: preview, version choice, download)">
      <div className="flex h-80 w-full flex-col">
        <FileViewer adapter={adapter} fileId={11} />
      </div>
    </Sample>
    <Sample title="FileFamilyIcon">
      <div className="flex flex-wrap gap-2">
        <FileFamilyIcon family="FOLDER" />
        {FILE_FAMILIES.map(family => (
          <FileFamilyIcon key={family} family={family} />
        ))}
      </div>
    </Sample>
    <Sample title="QuotaPill">
      <div className="flex flex-wrap gap-2">
        <QuotaPill usedBytes={1_200_000_000} quotaBytes={5_000_000_000} />
        <QuotaPill usedBytes={4_800_000_000} quotaBytes={5_000_000_000} />
        <QuotaPill usedBytes={320_000_000} quotaBytes={null} />
      </div>
    </Sample>
  </div>
);
