'use client';

import { FilePen, MoreHorizontal } from 'lucide-react';
import { type MouseEvent, useCallback, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { StatusBadge } from '../list/StatusBadge.tsx';
import { formatDate } from '../logic/pure/format.ts';
import { INTERACTIVE_SELECTOR } from '../logic/pure/rowActivation.ts';
import { useRowActivation } from '../logic/react/useRowActivation.ts';
import { Button } from '../primitives/button.tsx';
import { Card, CardContent, CardFooter } from '../primitives/card.tsx';
import { Checkbox } from '../primitives/checkbox.tsx';
import { cn } from '../primitives/cn.ts';
import { type FileDragItem, useFileDraggable } from './fileDragAndDrop.tsx';
import { FileFamilyIcon, FileTypeIcon } from './FileFamilyIcon.tsx';
import { type FileItemHandlers, FileItemActions } from './FileItemActions.tsx';
import { FileLinkChips } from './FileLinkChips.tsx';
import { FileNameText } from './FileNameText.tsx';
import { FileOriginMark } from './FileOriginMark.tsx';
import { FILE_TILE_SELECTED_CLASS } from './FolderCard.tsx';
import type { FileLinkKind } from './fileManagerAdapter.ts';
import { FILE_NEWEST_VERSION_STATE, FILE_SCAN_STATUS } from './fileStatus.ts';
import {
  DEFAULT_FILE_TILE_IMAGE_FIT,
  FILE_FAMILY_LABELS,
  FILE_TILE_MEDIA_ASPECT_CLASS,
  type FileTileImageFit,
  type FileView,
  fileSizeLabelOf,
  fileTileExcerptOf,
  fileTileImageClassOf,
  fileTileSizesOf,
  fileTileSrcSetOf,
  fileTileUrlOf,
  newestVersionStateOf,
  personWithOnBehalfOf,
} from './fileView.ts';
import { useQueuedImage } from './useQueuedImage.tsx';

export interface FileCardSelection {
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
  /** Any card is selected: every checkbox stays visible (otherwise they appear on hover / focus). */
  anySelected: boolean;
  disabled?: boolean;
}

export interface FileCardProps {
  file: FileView;
  /** Opens the drawer; the grid passes it from the list's `rowAction`. */
  onActivate?: (() => void) | null;
  handlers: FileItemHandlers;
  inTrash: boolean;
  canWrite: boolean;
  writesAllowed: boolean;
  /** Bulk selection (absent = no checkbox, e.g. read-only). */
  selection?: FileCardSelection;
  /** What a drag of the card moves (the file, or the selection it belongs to); absent = not draggable. */
  dragItem?: FileDragItem | null;
  /** The adapter's link kinds (capability `links`); absent = no link chips. */
  linkKinds?: readonly FileLinkKind[];
  /** Without a trash Delete removes the file. */
  hasTrash?: boolean;
  /** Leaves the actions out that the viewer has no right for instead of drawing them switched off (`FileItemActions`). */
  hidesUnavailable?: boolean;
  /** The badge of uncommitted working-copy changes (capability `workingCopy`); absent = no badge. */
  workingCopyLabel?: string;
  /** The grid's row key (set by `EntityListGrid`): lands on the card's root, so tests and agents find the card. */
  'data-row-key'?: string;
  /**
   * The tile of the Finder-like grid (board DS-13 / DS-19): preview on the warm surface with the kind in its corner,
   * name and "Kind · Size", "⋯"; a click selects (⌘ / Ctrl adds, Shift a range), a double click opens (`onActivate`).
   * Absent = the card with checkbox and actions footer.
   */
  onSelectClick?: (modifiers: { toggle: boolean; range: boolean }) => void;
  /** The tile is selected (the file selection surface with an edge). */
  selected?: boolean;
  /** "⋯" opens the file's context menu at the button. */
  onOpenMenu?: (button: HTMLElement) => void;
  /** The "Kind" text under the name (the list's Kind column); default the type label or the family. */
  kindLabel?: string;
  /**
   * How the picture fills the media box (4:3): `contain` (default) the whole picture centred on the tile's ground, never
   * cut; `cover` fills the box and cuts the rest (a page thumbnail keeps its top). The box carries it as `data-image-fit`.
   */
  tileImageFit?: FileTileImageFit;
}

/** A click outside the tile's own buttons. */
const outsideControls = (event: MouseEvent<HTMLElement>) => !(event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR));

/**
 * The first lines of a text, code, CSV or Markdown file ({@link FileView.previewExcerpt}) on a tile without a picture:
 * a text node in a monospace `<pre>`, clipped by the tile; never markup, never Markdown.
 */
const FileExcerptTile = ({ excerpt }: { excerpt: string }) => (
  <pre
    data-slot="file-tile-excerpt"
    aria-hidden="true"
    className="size-full overflow-hidden px-3 pt-3 pb-9 text-left font-mono text-[10.5px] leading-[14px] whitespace-pre text-muted-foreground"
  >
    {excerpt}
  </pre>
);

/**
 * The thumbnail, the first lines of a text file ({@link FileView.previewExcerpt}) or the family icon (`iconSize`: the
 * tile's 56 px). The picture waits for a slot of the grid's queue
 * once it comes near the viewport and retries a failed load (`useQueuedImage`); after the last retry the icon. With
 * several sizes of the picture ({@link FileView.tileSources}) the `<img>` carries `srcset` and `sizes` for the tile as
 * the placeholder measured it and `fit` draws it (`fileTileSizesOf`), so the browser loads the smallest size that fills
 * the drawn picture at the screen's pixel density. `fit` `contain` shows the whole picture, `cover` fills the box.
 */
const FilePreviewTile = ({ file, iconSize = 'lg', fit = DEFAULT_FILE_TILE_IMAGE_FIT }: { file: FileView; iconSize?: 'lg' | 'preview'; fit?: FileTileImageFit }) => {
  const tileUrl = file.isFolder ? null : fileTileUrlOf(file);
  const image = useQueuedImage(tileUrl);
  const [cellSize, setCellSize] = useState<{ width: number; height: number } | null>(null);
  const { placeholderRef } = image;
  const measuredPlaceholderRef = useCallback(
    (element: Element | null) => {
      placeholderRef(element);
      if (element === null) return;
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) setCellSize({ width, height });
    },
    [placeholderRef]
  );
  if (file.isFolder) return <FileFamilyIcon family="FOLDER" size={iconSize} />;
  if (!tileUrl) {
    const excerpt = fileTileExcerptOf(file);
    return excerpt !== null ? <FileExcerptTile excerpt={excerpt} /> : <FileFamilyIcon family={file.family} extension={file.extension} size={iconSize} />;
  }
  if (image.phase === 'failed') return <FileFamilyIcon family={file.family} extension={file.extension} size={iconSize} />;
  if (image.src) {
    const srcSet = fileTileSrcSetOf(file);
    const sizes = srcSet !== null && cellSize !== null ? fileTileSizesOf(file, cellSize.width, cellSize.height, fit) : null;
    return (
      <img
        key={image.attempt}
        // srcset and sizes before src: the browser picks from srcset instead of starting the src first
        {...(srcSet !== null && sizes !== null ? { srcSet, sizes } : {})}
        src={image.src}
        alt=""
        draggable={false}
        className={cn('size-full', fileTileImageClassOf(file, fit))}
        onLoad={image.onLoad}
        onError={image.onError}
      />
    );
  }
  return <span ref={measuredPlaceholderRef} aria-hidden="true" className="block size-full" />;
};

/**
 * The grid card of a file: preview tile (thumbnail or family icon), name, size · date, link chips, the scan badge
 * whenever the file is not released, the actions in the footer. A click opens the drawer; the checkbox selects it.
 */
export const FileCard = ({
  file,
  onActivate,
  handlers,
  inTrash,
  canWrite,
  writesAllowed,
  selection,
  dragItem,
  linkKinds,
  hasTrash = true,
  hidesUnavailable = false,
  workingCopyLabel,
  'data-row-key': rowKey,
  onSelectClick,
  selected = false,
  onOpenMenu,
  kindLabel,
  tileImageFit = DEFAULT_FILE_TILE_IMAGE_FIT,
}: FileCardProps) => {
  const { t } = useTranslate();
  const activation = useRowActivation(onSelectClick ? undefined : onActivate);
  const drag = useFileDraggable(dragItem ?? null);
  const showStatus = !file.isFolder && file.scanStatus !== 'CLEAN' && file.scanStatus !== 'SKIPPED';
  const newestVersionState = showStatus ? null : newestVersionStateOf(file);
  const statusBadges = (showStatus || newestVersionState !== null || (workingCopyLabel && file.hasWorkingCopyChanges)) && (
    <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
      {showStatus && <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} className="shadow-sm" />}
      {!showStatus && newestVersionState !== null && <StatusBadge value={newestVersionState} map={FILE_NEWEST_VERSION_STATE} className="shadow-sm" />}
      {workingCopyLabel && file.hasWorkingCopyChanges && <StatusBadge tone="info" label={workingCopyLabel} icon={FilePen} className="shadow-sm" />}
    </div>
  );
  if (onSelectClick) {
    const kindText = kindLabel ?? (file.typeLabel || t(FILE_FAMILY_LABELS[file.family]));
    // a file without a size of its own (a provider's document) names its kind only, no "—"
    const facts = file.isFolder || file.hasNoSize ? kindText : `${kindText} · ${fileSizeLabelOf(file)}`;
    return (
      <div
        data-row-key={rowKey}
        aria-selected={selected}
        className={cn(
          'surface group/tile flex cursor-default flex-col overflow-hidden rounded-[20px] transition-colors select-none motion-reduce:transition-none',
          selected && FILE_TILE_SELECTED_CLASS,
          drag.isDragging && 'opacity-50'
        )}
        onMouseDown={event => event.shiftKey && event.preventDefault()}
        onClick={event => outsideControls(event) && onSelectClick({ toggle: event.metaKey || event.ctrlKey, range: event.shiftKey })}
        onDoubleClick={event => outsideControls(event) && onActivate?.()}
        {...drag.dragProps}
      >
        <div
          data-slot="file-tile-media"
          data-image-fit={tileImageFit}
          className={cn('relative mx-2 mt-2 flex items-center justify-center overflow-hidden rounded-[14px] bg-surface-warm', FILE_TILE_MEDIA_ASPECT_CLASS)}
        >
          <FilePreviewTile file={file} iconSize="preview" fit={tileImageFit} />
          {statusBadges}
          {/* the kind in the corner, also over a thumbnail */}
          <FileTypeIcon family={file.family} extension={file.extension} size="corner" className="absolute bottom-2.5 left-2.5" />
        </div>
        <div className="flex items-center gap-2.5 px-3.5 pt-2.5 pb-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex min-w-0 items-center gap-1.5 text-sm leading-[19px] font-semibold">
              <FileNameText name={file.name} />
              <FileOriginMark file={file} />
            </h3>
            <p className="truncate text-[12.5px] leading-[17px] text-muted-foreground">{facts}</p>
          </div>
          {onOpenMenu && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="rounded-full text-muted-foreground"
              aria-label={t('Actions for %name%', { replacements: { name: file.name } })}
              aria-haspopup="menu"
              onClick={event => onOpenMenu(event.currentTarget)}
            >
              <MoreHorizontal />
            </Button>
          )}
        </div>
      </div>
    );
  }
  const dateLine = inTrash
    ? file.deletedBy
      ? t('Deleted %date% by %user%', { replacements: { date: formatDate(file.deletedAt), user: file.deletedBy } })
      : t('Deleted %date%', { replacements: { date: formatDate(file.deletedAt) } })
    : [formatDate(file.createdAt), personWithOnBehalfOf(file.uploadedBy, file.uploadedOnBehalfOf, t)].filter(Boolean).join(' · ');

  return (
    <Card
      data-row-key={rowKey}
      className={cn(
        'group/card gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md motion-reduce:transition-none',
        onActivate && 'cursor-pointer',
        selection?.selected && 'ring-2 ring-primary',
        drag.isDragging && 'opacity-50'
      )}
      {...activation}
      {...drag.dragProps}
    >
      <div
        data-slot="file-tile-media"
        data-image-fit={tileImageFit}
        className={cn('relative flex items-center justify-center overflow-hidden bg-tint', FILE_TILE_MEDIA_ASPECT_CLASS)}
      >
        <FilePreviewTile file={file} fit={tileImageFit} />
        {selection && (
          <div
            data-row-action-ignore
            className={cn(
              'absolute top-2.5 left-2.5 flex rounded-md bg-card/90 p-1 shadow-sm transition-opacity duration-150 motion-reduce:transition-none',
              selection.selected || selection.anySelected ? 'opacity-100' : 'opacity-0 group-hover/card:opacity-100 focus-within:opacity-100'
            )}
          >
            <Checkbox
              checked={selection.selected}
              onCheckedChange={checked => selection.onSelectedChange(checked === true)}
              disabled={selection.disabled}
              aria-label={t('Select %name%', { replacements: { name: file.name } })}
            />
          </div>
        )}
        {(showStatus || newestVersionState !== null || (workingCopyLabel && file.hasWorkingCopyChanges)) && (
          <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
            {showStatus && <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} className="shadow-sm" />}
            {!showStatus && newestVersionState !== null && (
              <StatusBadge value={newestVersionState} map={FILE_NEWEST_VERSION_STATE} className="shadow-sm" />
            )}
            {workingCopyLabel && file.hasWorkingCopyChanges && <StatusBadge tone="info" label={workingCopyLabel} icon={FilePen} className="shadow-sm" />}
          </div>
        )}
        {/* over a thumbnail the type stays readable; the icon of a file without one says it already */}
        {(fileTileUrlOf(file) || fileTileExcerptOf(file) || file.typeLabel) && !file.isFolder && (
          <span className="absolute bottom-2.5 left-2.5 rounded-md bg-card/90 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground uppercase shadow-sm">
            {file.typeLabel || file.extension || t(FILE_FAMILY_LABELS[file.family])}
          </span>
        )}
      </div>
      <CardContent className="flex-1 space-y-1.5 p-4">
        <h3 className="flex min-w-0 items-center gap-1.5 font-semibold" title={file.name}>
          <span className="min-w-0 truncate">{file.name}</span>
          <FileOriginMark file={file} />
        </h3>
        <p className="truncate text-sm text-muted-foreground">
          {/* a file without a size of its own (a provider's document) names its date and who changed it, no "—" */}
          {file.isFolder || file.hasNoSize ? dateLine : `${fileSizeLabelOf(file)} · ${dateLine}`}
        </p>
        {linkKinds && <FileLinkChips links={file.links} kinds={linkKinds} showEmpty={false} />}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t px-4 pt-3 pb-4">
        <FileItemActions
          file={file}
          handlers={handlers}
          inTrash={inTrash}
          canWrite={canWrite}
          writesAllowed={writesAllowed}
          hasTrash={hasTrash}
          hidesUnavailable={hidesUnavailable}
        />
      </CardFooter>
    </Card>
  );
};
