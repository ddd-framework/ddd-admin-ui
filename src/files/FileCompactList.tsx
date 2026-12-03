'use client';

import { ArrowDown, ArrowUp, MoreHorizontal } from 'lucide-react';
import { type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, useEffect, useMemo, useState } from 'react';

import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { EmptyValue } from '../list/EmptyValue.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { Skeleton } from '../primitives/skeleton.tsx';
import { DROP_ACTIVE_CLASS, DROP_CANDIDATE_CLASS, type FileDragItem, type FileDropTarget, useFileDraggable, useFileDropTarget } from './fileDragAndDrop.tsx';
import { FileTypeIcon } from './FileFamilyIcon.tsx';
import { fileKindOf } from './fileKinds.ts';
import { FileDateText, FileExtensionText, FilePersonText } from './fileListCells.tsx';
import type { FileListQuery, FileListState } from './fileManagerAdapter.ts';
import { FileNameText } from './FileNameText.tsx';
import {
  DEFAULT_FILE_LIST_COLUMNS,
  FILE_LIST_COLUMN_LABELS,
  type FileListColumn,
  type FileListOrderKey,
  type FileListSort,
  nextFileListSort,
  sortFoldersForList,
} from './fileListPreferences.ts';
import { type FileItemId, type FileView, type FolderView, fileSizeLabelOf } from './fileView.ts';
import { folderSizeLabel } from './FolderCard.tsx';

/** One row of the compact list's top level: the open folder's folders, then its files. */
export type FileCompactEntry = { kind: 'folder'; folder: FolderView } | { kind: 'file'; file: FileView };

/** The selection change a click asks for: one row, a toggled row, or a range of the rows as shown. */
export type FileCompactSelectionChange = { mode: 'only' | 'toggle'; key: string } | { mode: 'range'; keys: readonly string[] } | { mode: 'clear' };

export interface FileCompactListProps {
  entries: readonly FileCompactEntry[];
  /** Every folder of the area (the disclosure shows a folder's subfolders from here). */
  folders: readonly FolderView[];
  /** The request of the open folder: an open subfolder lists its files with the same order and filters. */
  baseQuery: FileListQuery;
  useFiles: (query: FileListQuery | null) => FileListState;
  isLoading: boolean;
  isFetchingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  error?: string;
  emptyMessage: ReactNode;
  /** The files of an open subfolder (`null` once it closes): the manager selects and acts on them like the others. */
  onNestedFilesChange: (folderId: string, files: readonly FileView[] | null) => void;
  selectedKeys: ReadonlySet<string>;
  onSelectionChange: (change: FileCompactSelectionChange) => void;
  /** The anchor of Shift ranges (the last row clicked without Shift). */
  anchorKey: string | null;
  onOpenFile: (file: FileView) => void;
  onOpenFolder: (folder: FolderView) => void;
  /** The "Kind" text of a row. */
  kindLabelOf: (entry: FileCompactEntry) => string;
  /** Marks after a file's name: deviating states, the origin of a copy. */
  renderFileMarks?: (file: FileView) => ReactNode;
  /** Opens a row's menu at its "⋯" button (the same menu as a right click). */
  onOpenMenu: (entry: FileCompactEntry, button: HTMLElement) => void;
  /** Drags: a file (or the selection it belongs to); folders take drops. Absent = no drag and drop. */
  dragItemFor?: (file: FileView) => FileDragItem;
  dropTargetOf?: (folderId: FileItemId | null, label: string) => FileDropTarget | null;
  folderDraggable?: boolean;
  /** The columns shown, in order (`name` first); default Name, Changed, Size, Kind (board RB DS-14). */
  columns?: readonly FileListColumn[];
  /** The list's sort (the arrow on the sorted column). */
  sort?: FileListSort | null;
  /** A click on a sortable column's header: the same column reverses, another one starts with its default direction. */
  onSortChange?: (sort: FileListSort) => void;
  /** The orders the list can be sorted by (the adapter's); default every column. */
  sortableOrders?: readonly FileListOrderKey[];
  /** A right click on the header row (the column menu). */
  onHeaderContextMenu?: (event: MouseEvent<HTMLElement>) => void;
  /** The Status column's content of a file (only deviating states); absent = empty. */
  renderFileStatus?: (file: FileView) => ReactNode;
  /** Who uploaded a file / created a folder, as the full text (the column shows the first name). */
  uploaderOf?: (entry: FileCompactEntry) => string | null;
}

/** The key a file row carries (the manager's selection and `data-row-key` use the same). */
export const compactFileKey = (file: FileView): string => String(file.id);
/** The selection key of a folder row (`folder:<id>`; files keep their id). */
export const compactFolderKey = (folder: Pick<FolderView, 'id'>): string => `folder:${String(folder.id)}`;

/** A click on a row: Shift extends from the anchor, Cmd / Ctrl toggles, else the row alone. */
const selectRow = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>, key: string, context: Pick<RowContext, 'anchorKey' | 'onSelectionChange'>) => {
  if (event.shiftKey && context.anchorKey !== null && context.anchorKey !== key) {
    context.onSelectionChange({ mode: 'range', keys: visibleFileKeysBetween(event.currentTarget, context.anchorKey, key) });
  } else if (event.metaKey || event.ctrlKey) {
    context.onSelectionChange({ mode: 'toggle', key });
  } else {
    context.onSelectionChange({ mode: 'only', key });
  }
};

/** The tracks of the columns (board RB DS-15 widths); the name takes the rest, the "⋯" 32 px. */
const COLUMN_TRACK: Readonly<Record<FileListColumn, string>> = {
  name: 'minmax(220px, 1fr)',
  size: '84px',
  updated: '132px',
  created: '100px',
  kind: '190px',
  extension: '64px',
  status: '112px',
  uploader: '118px',
};
const MENU_TRACK = '32px';
const END_ALIGNED: ReadonlySet<FileListColumn> = new Set(['size']);

/** One template for the header and every row, so the columns line up. */
const gridStyleOf = (columns: readonly FileListColumn[]): CSSProperties => ({
  gridTemplateColumns: [...columns.map(column => COLUMN_TRACK[column]), MENU_TRACK].join(' '),
});

/**
 * A row: 30 px, 8 px inset, the hover tint; selected rows lie on the file selection surface, and consecutive selected
 * rows form one surface (board RB DS-20): only the run's first row is rounded on top, its last at the bottom.
 */
const ROW_CLASS = cn(
  'grid h-[30px] cursor-default items-center gap-x-4 rounded-[10px] px-2 text-[13px] outline-none select-none',
  'hover:bg-tint focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  'aria-selected:bg-file-selection aria-selected:hover:bg-file-selection-strong',
  'aria-selected:[[aria-selected=true]+&]:rounded-t-none aria-selected:[&:has(+[aria-selected=true])]:rounded-b-none'
);
/** Indent per level (board RB DS-14). */
const INDENT_PX = 18;
/** Twisty (14) + gap (6): where a file's icon starts under a folder's. */
const TWISTY_SPACE_PX = 20;

/** Arrow keys move between the rows; Right / Left open and close a folder; Enter opens. */
const focusSiblingRow = (row: HTMLElement, step: 1 | -1 | 'first' | 'last') => {
  const list = row.closest('[data-file-compact-list]');
  if (!list) return;
  const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-compact-row]'));
  const index = rows.indexOf(row);
  const next = step === 'first' ? rows[0] : step === 'last' ? rows.at(-1) : rows[Math.min(rows.length - 1, Math.max(0, index + step))];
  next?.focus();
};

/** The keys of the rows from one to another, in the order they are shown. */
const visibleFileKeysBetween = (row: HTMLElement, fromKey: string, toKey: string): string[] => {
  const list = row.closest('[data-file-compact-list]');
  if (!list) return [toKey];
  const keys = Array.from(list.querySelectorAll<HTMLElement>('[data-compact-file-key]')).map(element => element.dataset.compactFileKey ?? '');
  const start = keys.indexOf(fromKey);
  const end = keys.indexOf(toKey);
  if (start === -1 || end === -1) return [toKey];
  return keys.slice(Math.min(start, end), Math.max(start, end) + 1);
};

interface RowContext extends Omit<FileCompactListProps, 'entries' | 'isLoading' | 'isFetchingMore' | 'hasMore' | 'onLoadMore' | 'error' | 'emptyMessage' | 'columns'> {
  t: TranslateFn;
  columns: readonly FileListColumn[];
  gridStyle: CSSProperties;
  expanded: ReadonlySet<string>;
  toggle: (folderId: string, open?: boolean) => void;
  childrenOf: ReadonlyMap<string | null, FolderView[]>;
}

/** "⋯": only on hover, focus or a selected row (board RB DS-14); always on a touch screen. */
const MenuButton = ({ label, onOpen }: { label: string; onOpen: (button: HTMLElement) => void }) => (
  <Button
    type="button"
    variant="ghost"
    size="icon-sm"
    data-row-action-ignore
    tabIndex={-1}
    aria-label={label}
    className="size-6 justify-self-end text-muted-foreground opacity-0 group-hover/compact:opacity-100 group-focus-within/compact:opacity-100 group-aria-selected/compact:opacity-100 max-md:opacity-100"
    onClick={event => {
      event.stopPropagation();
      onOpen(event.currentTarget);
    }}
    onDoubleClick={event => event.stopPropagation()}
  >
    <MoreHorizontal />
  </Button>
);

/** The disclosure triangle of a folder (12 px, filled). */
const Twisty = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 12 12" aria-hidden className={cn('size-3 transition-transform duration-150 motion-reduce:transition-none', open && 'rotate-90')}>
    <path d="M4.25 2.5 8.75 6l-4.5 3.5Z" fill="currentColor" />
  </svg>
);

/** The cells after the name, in the columns' order. */
const OtherCells = ({ entry, context }: { entry: FileCompactEntry; context: RowContext }) => (
  <>
    {context.columns.map(column => {
      if (column === 'name') return null;
      const endAligned = END_ALIGNED.has(column);
      const cellClass = cn('min-w-0 text-muted-foreground', endAligned && 'text-right tabular-nums');
      const folder = entry.kind === 'folder' ? entry.folder : null;
      const file = entry.kind === 'file' ? entry.file : null;
      let content: ReactNode = null;
      if (column === 'size') content = folder ? (folderSizeLabel(folder, context.t) ?? <EmptyValue />) : file ? fileSizeLabelOf(file) : null;
      else if (column === 'updated') content = <FileDateText value={folder ? (folder.updatedAt ?? folder.createdAt) : (file?.updatedAt ?? file?.createdAt)} />;
      else if (column === 'created') content = <FileDateText value={folder ? folder.createdAt : file?.createdAt} dateOnly />;
      // the kind never shortens (its track fits "PowerPoint presentation")
      else if (column === 'kind') content = <span className="whitespace-nowrap">{context.kindLabelOf(entry)}</span>;
      else if (column === 'extension') content = <FileExtensionText extension={file ? file.extension : null} />;
      else if (column === 'status') content = file ? context.renderFileStatus?.(file) : null;
      else if (column === 'uploader') {
        const full = context.uploaderOf?.(entry) ?? null;
        content = <FilePersonText name={full} />;
      }
      return (
        <span key={column} role="gridcell" className={cn(cellClass, column !== 'status' && 'truncate', column === 'status' && 'flex items-center gap-1')}>
          {content}
        </span>
      );
    })}
  </>
);

const FileRow = ({ file, depth, context }: { file: FileView; depth: number; context: RowContext }) => {
  const key = compactFileKey(file);
  const selected = context.selectedKeys.has(key);
  const drag = useFileDraggable(context.dragItemFor ? context.dragItemFor(file) : null);
  const kind = fileKindOf(file);
  const select = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => selectRow(event, key, context);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a grid row of a tree-like list (role row, tab stop, arrow keys)
    <div
      role="row"
      tabIndex={0}
      aria-selected={selected}
      data-compact-row=""
      data-compact-file-key={key}
      data-row-key={`file-${key}`}
      style={context.gridStyle}
      className={cn(ROW_CLASS, 'group/compact', drag.isDragging && 'opacity-50')}
      onClick={select}
      onMouseDown={event => event.shiftKey && event.preventDefault()}
      onDoubleClick={() => context.onOpenFile(file)}
      onKeyDown={event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          context.onOpenFile(file);
        } else if (event.key === ' ') {
          event.preventDefault();
          select(event);
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          focusSiblingRow(event.currentTarget, event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          focusSiblingRow(event.currentTarget, event.key === 'Home' ? 'first' : 'last');
        }
      }}
      {...drag.dragProps}
    >
      <span role="gridcell" className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: depth * INDENT_PX + TWISTY_SPACE_PX }}>
        <FileTypeIcon kind={kind} size="xs" />
        <FileNameText name={file.name} className="font-medium" />
        {context.renderFileMarks?.(file)}
      </span>
      <OtherCells entry={{ kind: 'file', file }} context={context} />
      <MenuButton label={context.t('Actions for %name%', { replacements: { name: file.name } })} onOpen={button => context.onOpenMenu({ kind: 'file', file }, button)} />
    </div>
  );
};

/** The files of an open subfolder: its own request (same order and filters), reported to the manager. */
const FolderFiles = ({ folder, depth, context }: { folder: FolderView; depth: number; context: RowContext }) => {
  const folderKey = String(folder.id);
  const query = useMemo<FileListQuery>(() => ({ ...context.baseQuery, folderId: folder.id }), [context.baseQuery, folder.id]);
  const state = context.useFiles(query);
  const { onNestedFilesChange } = context;
  useEffect(() => {
    onNestedFilesChange(folderKey, state.items);
  }, [onNestedFilesChange, folderKey, state.items]);
  useEffect(() => () => onNestedFilesChange(folderKey, null), [onNestedFilesChange, folderKey]);
  const inset = 8 + depth * INDENT_PX + TWISTY_SPACE_PX;
  if (state.isLoading) {
    return (
      <div className="flex h-[30px] items-center px-2" style={{ paddingLeft: inset }} aria-hidden>
        <Skeleton className="h-3 w-40" />
      </div>
    );
  }
  return (
    <>
      {state.items.map(file => (
        <FileRow key={`file-${String(file.id)}`} file={file} depth={depth} context={context} />
      ))}
      {state.hasMore && (
        <button
          type="button"
          className="flex h-[30px] w-full items-center text-left text-[12.5px] font-semibold text-primary-emphasis hover:underline"
          style={{ paddingLeft: inset }}
          onClick={state.loadMore}
          disabled={state.isFetchingMore}
        >
          {state.isFetchingMore ? context.t('Loading…') : context.t('Load more')}
        </button>
      )}
      {state.isError && (
        <p className="flex h-[30px] items-center text-[12.5px] text-destructive" style={{ paddingLeft: inset }}>
          {context.t('The files could not be loaded.')}
        </p>
      )}
    </>
  );
};

const FolderBranch = ({ folder, depth, context }: { folder: FolderView; depth: number; context: RowContext }) => {
  const { t } = context;
  const key = String(folder.id);
  const selectionKey = compactFolderKey(folder);
  const selected = context.selectedKeys.has(selectionKey);
  const isOpen = context.expanded.has(key);
  const subfolders = context.childrenOf.get(key) ?? [];
  const drag = useFileDraggable(context.folderDraggable ? { kind: 'folder', folder } : null);
  const drop = useFileDropTarget(context.dropTargetOf ? context.dropTargetOf(folder.id, folder.name) : null);
  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: a grid row of a tree-like list (role row, tab stop, arrow keys) */}
      <div
        role="row"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-selected={selected}
        data-compact-row=""
        data-compact-file-key={selectionKey}
        data-row-key={`folder-${key}`}
        style={context.gridStyle}
        className={cn(ROW_CLASS, 'group/compact', drop.isCandidate && DROP_CANDIDATE_CLASS, drop.isOver && DROP_ACTIVE_CLASS, drag.isDragging && 'opacity-50')}
        onClick={event => selectRow(event, selectionKey, context)}
        onMouseDown={event => event.shiftKey && event.preventDefault()}
        onDoubleClick={() => context.onOpenFolder(folder)}
        onKeyDown={event => {
          if (event.key === 'Enter') {
            event.preventDefault();
            context.onOpenFolder(folder);
          } else if (event.key === ' ') {
            event.preventDefault();
            selectRow(event, selectionKey, context);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (!isOpen) context.toggle(key, true);
            else focusSiblingRow(event.currentTarget, 1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            context.toggle(key, false);
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            focusSiblingRow(event.currentTarget, event.key === 'ArrowDown' ? 1 : -1);
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            focusSiblingRow(event.currentTarget, event.key === 'Home' ? 'first' : 'last');
          }
        }}
        {...drag.dragProps}
        {...drop.dropProps}
      >
        <span role="gridcell" className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: depth * INDENT_PX }}>
          <button
            type="button"
            tabIndex={-1}
            data-row-action-ignore
            aria-label={isOpen ? t('Collapse %name%', { replacements: { name: folder.name } }) : t('Expand %name%', { replacements: { name: folder.name } })}
            className="inline-flex size-3.5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
            onClick={event => {
              event.stopPropagation();
              context.toggle(key);
            }}
            onDoubleClick={event => event.stopPropagation()}
          >
            <Twisty open={isOpen} />
          </button>
          <FileTypeIcon family="FOLDER" size="xs" />
          {drop.isOver ? <span className="min-w-0 truncate font-medium">{t('Drop to move here')}</span> : <FileNameText name={folder.name} className="font-medium" />}
        </span>
        <OtherCells entry={{ kind: 'folder', folder }} context={context} />
        <MenuButton label={t('Actions for the folder %name%', { replacements: { name: folder.name } })} onOpen={button => context.onOpenMenu({ kind: 'folder', folder }, button)} />
      </div>
      {isOpen && (
        <>
          {subfolders.map(child => (
            <FolderBranch key={`folder-${String(child.id)}`} folder={child} depth={depth + 1} context={context} />
          ))}
          <FolderFiles folder={folder} depth={depth + 1} context={context} />
        </>
      )}
    </>
  );
};

/** A column's header: a sort control where the list sorts by it, the arrow on the sorted column only. */
const HeaderCell = ({ column, context }: { column: FileListColumn; context: RowContext }) => {
  const { t, sort, onSortChange, sortableOrders } = context;
  const { label, context: textContext } = FILE_LIST_COLUMN_LABELS[column];
  const text = textContext ? t(label, { context: textContext }) : t(label);
  const sorted = sort?.orderBy === column ? sort.direction : undefined;
  const sortable = onSortChange !== undefined && (sortableOrders ?? []).includes(column);
  const endAligned = END_ALIGNED.has(column);
  const arrow = sorted === 'asc' ? <ArrowUp aria-hidden className="size-3" /> : sorted === 'desc' ? <ArrowDown aria-hidden className="size-3" /> : null;
  return (
    <span
      role="columnheader"
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
      className={cn('min-w-0', endAligned && 'text-right', column === 'name' && 'pl-[20px]')}
    >
      {sortable && sort ? (
        <button
          type="button"
          data-agent-action="sort"
          data-agent-action-key={column}
          className={cn(
            'inline-flex max-w-full items-center gap-1 rounded-md outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
            sorted && 'font-bold text-foreground'
          )}
          onClick={() => onSortChange?.(nextFileListSort(sort, column))}
        >
          <span className="truncate">{text}</span>
          {arrow}
        </button>
      ) : (
        <span className={cn('inline-flex items-center gap-1', sorted && 'font-bold text-foreground')}>
          {text}
          {arrow}
        </span>
      )}
    </span>
  );
};

/**
 * The compact list (the Finder's list view, board RB DS-14): one 30 px row per entry with a 16 px kind icon before the
 * name, the columns the person chose (default Name, Changed, Size, Kind), folders open in place with their disclosure
 * triangle (Right / Left on the keyboard) and by a double click. A click selects (⌘ / Ctrl adds, Shift a range, ⌘ /
 * Ctrl+A all, Esc none), a double click or Enter opens; "⋯" (on hover and on selected rows) opens the same menu as a
 * right click. Selected rows lie on one surface per run.
 */
export const FileCompactList = ({ entries, isLoading, isFetchingMore, hasMore, onLoadMore, error, emptyMessage, columns: columnsProp, ...rest }: FileCompactListProps) => {
  const { t } = useTranslate();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const columns = columnsProp ?? DEFAULT_FILE_LIST_COLUMNS.compact;
  const childrenOf = useMemo(() => {
    const map = new Map<string | null, FolderView[]>();
    for (const folder of rest.folders) {
      const parent = folder.parentId === null ? null : String(folder.parentId);
      const siblings = map.get(parent) ?? [];
      siblings.push(folder);
      map.set(parent, siblings);
    }
    // the open folder's sort, also inside the folders opened in place
    const sort = rest.baseQuery.orderBy ? { orderBy: rest.baseQuery.orderBy, direction: rest.baseQuery.orderDirection ?? 'asc' } : null;
    for (const [parent, siblings] of map) map.set(parent, sortFoldersForList(siblings, sort));
    return map;
  }, [rest.folders, rest.baseQuery.orderBy, rest.baseQuery.orderDirection]);
  const toggle = (folderId: string, open?: boolean) =>
    setExpanded(previous => {
      const next = new Set(previous);
      const shouldOpen = open ?? !next.has(folderId);
      if (shouldOpen) next.add(folderId);
      else next.delete(folderId);
      return next;
    });
  const gridStyle = useMemo(() => gridStyleOf(columns), [columns]);
  const context: RowContext = { ...rest, t, columns, gridStyle, expanded, toggle, childrenOf };

  if (isLoading) {
    return (
      <div className="space-y-2 p-3" aria-busy>
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
      </div>
    );
  }
  if (error) return <p className="p-6 text-center text-sm text-destructive">{error}</p>;
  if (entries.length === 0) return <p className="p-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Cmd / Ctrl+A and Esc over the rows (the rows are the tab stops)
    <div
      role="treegrid"
      aria-label={t('Files', { context: 'files-label' })}
      aria-multiselectable
      data-file-compact-list=""
      className="overflow-x-auto px-2 pt-1 pb-2"
      onKeyDown={event => {
        if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'a') {
          event.preventDefault();
          const keys = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-compact-file-key]')).map(element => element.dataset.compactFileKey ?? '');
          rest.onSelectionChange({ mode: 'range', keys: keys.filter(Boolean) });
        } else if (event.key === 'Escape' && rest.selectedKeys.size > 0) {
          event.preventDefault();
          rest.onSelectionChange({ mode: 'clear' });
        }
      }}
    >
      <div className="min-w-max">
        {/* biome-ignore lint/a11y/noStaticElementInteractions: the header's right click opens the column menu */}
        <div
          role="row"
          style={gridStyle}
          className="grid h-8 items-center gap-x-4 px-2 text-[11.5px] font-semibold text-muted-foreground shadow-[inset_0_-1px_0_var(--color-border)]"
          onContextMenu={rest.onHeaderContextMenu}
        >
          {columns.map(column => (
            <HeaderCell key={column} column={column} context={context} />
          ))}
          <span aria-hidden />
        </div>
        <div className="pt-1">
          {entries.map(entry =>
            entry.kind === 'folder' ? (
              <FolderBranch key={`folder-${String(entry.folder.id)}`} folder={entry.folder} depth={0} context={context} />
            ) : (
              <FileRow key={`file-${String(entry.file.id)}`} file={entry.file} depth={0} context={context} />
            )
          )}
        </div>
      </div>
      {hasMore && (
        <div className="flex justify-center py-2">
          <Button type="button" variant="outline" size="sm" onClick={onLoadMore} loading={isFetchingMore}>
            {t('Load more')}
          </Button>
        </div>
      )}
    </div>
  );
};
