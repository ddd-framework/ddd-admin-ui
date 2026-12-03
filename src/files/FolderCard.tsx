'use client';

import { MoreHorizontal } from 'lucide-react';
import type { MouseEvent } from 'react';

import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { INTERACTIVE_SELECTOR } from '../logic/pure/rowActivation.ts';
import { useRowActivation } from '../logic/react/useRowActivation.ts';
import { Button } from '../primitives/button.tsx';
import { Card, CardContent } from '../primitives/card.tsx';
import { cn } from '../primitives/cn.ts';
import { DROP_ACTIVE_CLASS, DROP_CANDIDATE_CLASS, type FileDropTarget, useFileDraggable, useFileDropTarget } from './fileDragAndDrop.tsx';
import { FileFamilyIcon, FileTypeIcon } from './FileFamilyIcon.tsx';
import { type FolderView, personWithOnBehalfOf } from './fileView.ts';
import { FolderActionsMenu, type FolderTreeActions } from './FolderTree.tsx';

export interface FolderCardProps {
  folder: FolderView;
  /** Depth of the folder (top level = 1), for the "New subfolder" limit. */
  depth: number;
  onOpen: () => void;
  actions?: FolderTreeActions;
  writesAllowed: boolean;
  maxFolderDepth?: number;
  /** A mouse drag moves the folder with its subtree (inside a `FileDndProvider` that allows it). */
  draggable?: boolean;
  /** Files and folders dropped onto the card move into this folder; absent = no drop target. */
  dropTarget?: FileDropTarget | null;
  /** The grid's row key (set by `EntityListGrid`): lands on the card's root. */
  'data-row-key'?: string;
  /**
   * The tile of the Finder-like grid (board RB DS-13 / DS-19): a click selects (⌘ / Ctrl adds, Shift a range), a double
   * click opens. Absent = a click opens.
   */
  onSelectClick?: (modifiers: { toggle: boolean; range: boolean }) => void;
  /** The tile is selected (the file selection surface with an edge). */
  selected?: boolean;
  /** "⋯" opens the folder's context menu at the button (instead of the folder actions menu). */
  onOpenMenu?: (button: HTMLElement) => void;
}

/** A click outside the tile's own buttons. */
const outsideControls = (event: MouseEvent<HTMLElement>) => !(event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR));

/** The tile's look (board RB DS-13): 64 px, radius 20, the card surface; selected on the file selection surface. */
export const FILE_TILE_SELECTED_CLASS = 'bg-file-selection ring-2 ring-brand-emphasis hover:bg-file-selection-strong';

/** `3 files`, or "Folder" when the backend sends no count. */
export const fileCountLabel = (count: number | null | undefined, t: TranslateFn): string =>
  typeof count === 'number' ? t('{count, plural, one {# file} other {# files}}', { count }) : t('Folder', { context: 'file-type' });

/** What a folder holds: `3 files`, else `1 entry` / `5 entries` (files and folders), else "Folder". */
export const folderContentLabel = (folder: Pick<FolderView, 'fileCount' | 'entryCount'>, t: TranslateFn): string =>
  typeof folder.fileCount !== 'number' && typeof folder.entryCount === 'number'
    ? t('{count, plural, one {# entry} other {# entries}}', { count: folder.entryCount })
    : fileCountLabel(folder.fileCount, t);

/**
 * A folder in a size column: `12 entries` (files and folders), else `3 files`, else `null` (the caller shows "—"); never
 * "Folder", the kind column already says that.
 */
export const folderSizeLabel = (folder: Pick<FolderView, 'fileCount' | 'entryCount'>, t: TranslateFn): string | null =>
  typeof folder.entryCount === 'number'
    ? t('{count, plural, one {# entry} other {# entries}}', { count: folder.entryCount })
    : typeof folder.fileCount === 'number'
      ? t('{count, plural, one {# file} other {# files}}', { count: folder.fileCount })
      : null;

/** A folder in the grid (folders come first): a click opens it, its menu holds the folder writes; drag source and drop target. */
export const FolderCard = ({
  folder,
  depth,
  onOpen,
  actions,
  writesAllowed,
  maxFolderDepth,
  draggable = false,
  dropTarget = null,
  'data-row-key': rowKey,
  onSelectClick,
  selected = false,
  onOpenMenu,
}: FolderCardProps) => {
  const { t } = useTranslate();
  const activation = useRowActivation(onSelectClick ? undefined : onOpen);
  const drag = useFileDraggable(draggable ? { kind: 'folder', folder } : null);
  const drop = useFileDropTarget(dropTarget);
  if (onSelectClick) {
    return (
      <div
        data-row-key={rowKey}
        aria-selected={selected}
        className={cn(
          'surface group/tile flex h-16 cursor-default items-center gap-3 rounded-[20px] pr-3 pl-3.5 transition-colors select-none motion-reduce:transition-none',
          selected && FILE_TILE_SELECTED_CLASS,
          drop.isCandidate && DROP_CANDIDATE_CLASS,
          drop.isOver && DROP_ACTIVE_CLASS,
          drag.isDragging && 'opacity-50'
        )}
        onMouseDown={event => event.shiftKey && event.preventDefault()}
        onClick={event => outsideControls(event) && onSelectClick({ toggle: event.metaKey || event.ctrlKey, range: event.shiftKey })}
        onDoubleClick={event => outsideControls(event) && onOpen()}
        {...drag.dragProps}
        {...drop.dropProps}
      >
        <FileTypeIcon family="FOLDER" size="tile" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm leading-[19px] font-semibold" title={folder.name}>
            {folder.name}
          </h3>
          <p className="truncate text-[12.5px] leading-[17px] text-muted-foreground">{drop.isOver ? t('Drop to move here') : folderContentLabel(folder, t)}</p>
        </div>
        {onOpenMenu && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-muted-foreground"
            aria-label={t('Actions for the folder %name%', { replacements: { name: folder.name } })}
            aria-haspopup="menu"
            onClick={event => onOpenMenu(event.currentTarget)}
          >
            <MoreHorizontal />
          </Button>
        )}
      </div>
    );
  }
  return (
    <Card
      data-row-key={rowKey}
      className={cn(
        'cursor-pointer gap-0 self-start py-0 transition-shadow hover:shadow-md motion-reduce:transition-none',
        drop.isCandidate && DROP_CANDIDATE_CLASS,
        drop.isOver && DROP_ACTIVE_CLASS,
        drag.isDragging && 'opacity-50'
      )}
      {...activation}
      {...drag.dragProps}
      {...drop.dropProps}
    >
      <CardContent className="flex items-center gap-3 p-4">
        <FileFamilyIcon family="FOLDER" size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold" title={folder.name}>
            {folder.name}
          </h3>
          <p className="text-sm text-muted-foreground">{drop.isOver ? t('Drop to move here') : folderContentLabel(folder, t)}</p>
          {!drop.isOver && personWithOnBehalfOf(folder.createdBy, folder.createdOnBehalfOf, t) && (
            <p className="truncate text-xs text-muted-foreground">
              {t('Created by %user%', { replacements: { user: personWithOnBehalfOf(folder.createdBy, folder.createdOnBehalfOf, t) ?? '' } })}
            </p>
          )}
        </div>
        {actions && <FolderActionsMenu folder={folder} depth={depth} actions={actions} writesAllowed={writesAllowed} maxFolderDepth={maxFolderDepth} />}
      </CardContent>
    </Card>
  );
};
