'use client';

import {
  ChevronDown,
  ChevronRight,
  Cloud,
  Copy,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPen,
  FolderPlus,
  Globe,
  HardDrive,
  House,
  Layers,
  Library,
  Link,
  MoreHorizontal,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useMemo, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../primitives/dropdown-menu.tsx';
import { Skeleton } from '../primitives/skeleton.tsx';
import { DROP_ACTIVE_CLASS, DROP_CANDIDATE_CLASS, type FileDropTarget, useFileDraggable, useFileDropTarget } from './fileDragAndDrop.tsx';
import { buildFileAreaTree } from './fileAreaTree.ts';
import {
  type FileAreaGroupView,
  type FileAreaIconKind,
  type FileAreaKey,
  type FileAreaRefView,
  type FileAreaSectionView,
  type FileAreaStatus,
  type FileItemId,
  type FolderView,
  folderPath,
  MAX_FOLDER_DEPTH,
  sameFileId,
} from './fileView.ts';

/** Where the manager stands: a folder of the area (`null` = its root), or the area's trash. */
export type FileLocation = { kind: 'folder'; folderId: FileItemId | null } | { kind: 'trash' };

/** The folder writes the tree offers (absent = read-only tree). */
export interface FolderTreeActions {
  /** The writes; absent = not offered (a reader still gets the copy entries). */
  onCreate?: (parentId: FileItemId | null) => void;
  onRename?: (folder: FolderView) => void;
  onMove?: (folder: FolderView) => void;
  onDelete?: (folder: FolderView) => void;
  /** Copies the folder's path (`/a/b`). */
  onCopyPath?: (folder: FolderView) => void;
  /** Copies a link that opens the folder. */
  onCopyLink?: (folder: FolderView) => void;
}

export interface FolderTreeProps {
  /** The areas the manager shows; with more than one they are the tree's roots. */
  areas: readonly FileAreaRefView[];
  areaKey: FileAreaKey;
  /** The selected area's folders (flat). */
  folders: readonly FolderView[];
  isLoading?: boolean;
  location: FileLocation;
  onSelectArea: (areaKey: FileAreaKey) => void;
  onNavigate: (location: FileLocation) => void;
  actions?: FolderTreeActions;
  /** Folder writes are shown but disabled while writes are off. */
  writesAllowed: boolean;
  /** The Trash node at the bottom (capability `trash`). */
  showTrash?: boolean;
  /** Folders drag with their subtree; folders and area roots take drops (another area's root = a move between areas). */
  dragEnabled?: boolean;
  /** Drops onto other areas' roots (capability `moveAcrossAreas`). */
  crossAreaDrops?: boolean;
  maxFolderDepth?: number;
  className?: string;
  /**
   * Draws the areas as a navigator: a filter field, "Overview", sections, groups (collapsed above a count) and
   * connections with their areas, each with its icon, second line and state; the open area's folders under its row.
   * Without it, several areas are plain roots.
   */
  navigator?: FolderTreeNavigator;
}

/** The navigator of a manager with many areas (`FolderTreeProps.navigator`). */
export interface FolderTreeNavigator {
  sections?: readonly FileAreaSectionView[];
  groups?: readonly FileAreaGroupView[];
  /** Groups with more areas start collapsed (default 8). */
  collapseAbove?: number;
  /** An "Overview" row at the top (no area open); absent = none. */
  onSelectOverview?: () => void;
  isOverviewActive?: boolean;
  /** Rows below the areas (a host action such as connecting another drive). */
  footer?: ReactNode;
}

const ROW_CLASS =
  'group/row flex h-8 w-full min-w-0 items-center gap-1.5 rounded-md pr-1 text-[13px] text-muted-foreground transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground motion-reduce:transition-none';
const ROW_ACTIVE_CLASS = 'bg-accent font-semibold text-foreground hover:bg-accent';

export interface FolderActionsMenuProps {
  folder: FolderView;
  depth: number;
  actions: FolderTreeActions;
  writesAllowed: boolean;
  maxFolderDepth?: number;
  /** The trigger's look (tree row: appears on hover; card: always visible). */
  triggerClassName?: string;
}

/** The folder's actions (tree row, folder card and row): New subfolder, Rename, Move, Delete. */
export const FolderActionsMenu = ({ folder, depth, actions, writesAllowed, maxFolderDepth = MAX_FOLDER_DEPTH, triggerClassName }: FolderActionsMenuProps) => {
  const { t } = useTranslate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-row-action-ignore
          aria-label={t('Actions for the folder %name%', { replacements: { name: folder.name } })}
          className={triggerClassName}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {actions.onCreate && (
          <DropdownMenuItem disabled={!writesAllowed || depth >= maxFolderDepth} onSelect={() => actions.onCreate?.(folder.id)}>
            <FolderPlus />
            {t('New subfolder')}
          </DropdownMenuItem>
        )}
        {actions.onRename && (
          <DropdownMenuItem disabled={!writesAllowed} onSelect={() => actions.onRename?.(folder)}>
            <FolderPen />
            {t('Rename', { context: 'folder-action' })}
          </DropdownMenuItem>
        )}
        {actions.onMove && (
          <DropdownMenuItem disabled={!writesAllowed} onSelect={() => actions.onMove?.(folder)}>
            <FolderInput />
            {t('Move', { context: 'folder-action' })}
          </DropdownMenuItem>
        )}
        {(actions.onCopyPath || actions.onCopyLink) && (actions.onCreate || actions.onRename || actions.onMove) && <DropdownMenuSeparator />}
        {actions.onCopyPath && (
          <DropdownMenuItem onSelect={() => actions.onCopyPath?.(folder)}>
            <Copy />
            {t('Copy path')}
          </DropdownMenuItem>
        )}
        {actions.onCopyLink && (
          <DropdownMenuItem onSelect={() => actions.onCopyLink?.(folder)}>
            <Link />
            {t('Copy link')}
          </DropdownMenuItem>
        )}
        {actions.onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" disabled={!writesAllowed} onSelect={() => actions.onDelete?.(folder)}>
              <Trash2 />
              {t('Delete folder')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

interface TreeNodeProps {
  folder: FolderView;
  areaKey: FileAreaKey;
  depth: number;
  childrenOf: ReadonlyMap<string | null, FolderView[]>;
  expanded: ReadonlySet<string>;
  onToggle: (folderId: string) => void;
  location: FileLocation;
  onNavigate: (location: FileLocation) => void;
  actions?: FolderTreeActions;
  writesAllowed: boolean;
  dragEnabled: boolean;
  maxFolderDepth: number;
  /** Extra indentation steps (the navigator: the area's own depth). */
  indent?: number;
}

const TreeNode = ({
  folder,
  areaKey,
  depth,
  childrenOf,
  expanded,
  onToggle,
  location,
  onNavigate,
  actions,
  writesAllowed,
  dragEnabled,
  maxFolderDepth,
  indent = 0,
}: TreeNodeProps) => {
  const { t } = useTranslate();
  const key = String(folder.id);
  const children = childrenOf.get(key) ?? [];
  const isOpen = expanded.has(key);
  const isActive = location.kind === 'folder' && sameFileId(location.folderId, folder.id);
  const FolderIcon = isActive || isOpen ? FolderOpen : Folder;
  const drag = useFileDraggable(dragEnabled ? { kind: 'folder', folder } : null);
  const drop = useFileDropTarget(dragEnabled ? { areaKey, folderId: folder.id, label: folder.name } : null);

  return (
    <li>
      <div
        className={cn(
          ROW_CLASS,
          isActive && ROW_ACTIVE_CLASS,
          drop.isCandidate && DROP_CANDIDATE_CLASS,
          drop.isOver && DROP_ACTIVE_CLASS,
          drag.isDragging && 'opacity-50'
        )}
        style={{ paddingLeft: `${(depth + indent) * 14}px` }}
        {...drag.dragProps}
        {...drop.dropProps}
      >
        {children.length > 0 ? (
          <button
            type="button"
            onClick={() => onToggle(key)}
            aria-label={isOpen ? t('Collapse %name%', { replacements: { name: folder.name } }) : t('Expand %name%', { replacements: { name: folder.name } })}
            aria-expanded={isOpen}
            className="inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ChevronRight aria-hidden className={cn('size-3.5 transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-90')} />
          </button>
        ) : (
          <span className="size-5 shrink-0" aria-hidden />
        )}
        <button
          type="button"
          data-tree-row=""
          onClick={() => onNavigate({ kind: 'folder', folderId: folder.id })}
          aria-current={isActive ? 'page' : undefined}
          className="flex h-full min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <FolderIcon aria-hidden className={cn('size-4 shrink-0', isActive ? 'text-primary-emphasis' : 'text-muted-foreground')} />
          <span className="min-w-0 flex-1 truncate">{folder.name}</span>
          {typeof folder.fileCount === 'number' && folder.fileCount > 0 && (
            <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums group-hover/row:hidden">{folder.fileCount}</span>
          )}
        </button>
        {actions && (
          <FolderActionsMenu
            folder={folder}
            depth={depth}
            actions={actions}
            writesAllowed={writesAllowed}
            maxFolderDepth={maxFolderDepth}
            triggerClassName="size-6 shrink-0 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 max-md:opacity-100 data-[state=open]:opacity-100"
          />
        )}
      </div>
      {isOpen && children.length > 0 && (
        <ul>
          {children.map(child => (
            <TreeNode
              key={String(child.id)}
              folder={child}
              areaKey={areaKey}
              depth={depth + 1}
              childrenOf={childrenOf}
              expanded={expanded}
              onToggle={onToggle}
              location={location}
              onNavigate={onNavigate}
              actions={actions}
              writesAllowed={writesAllowed}
              dragEnabled={dragEnabled}
              maxFolderDepth={maxFolderDepth}
              indent={indent}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

interface RootRowProps {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  trailing?: ReactNode;
  dropTarget?: FileDropTarget | null;
  /** The navigator: indentation steps, a state dot with its label. */
  depth?: number;
  status?: FileAreaStatus | null;
  statusLabel?: string | null;
  /** The navigator's grayed row of an area that cannot be read right now. */
  dim?: boolean;
}

/** A state dot (`warning`, `error`; nothing for `ok`) with its label as text for a warning, as a tooltip otherwise. */
const StatusDot = ({ status, label }: { status: FileAreaStatus | null | undefined; label?: string | null }) => {
  if (!status || status === 'ok') return null;
  return (
    <span className={cn('flex shrink-0 items-center gap-1 text-[11px] font-semibold', status === 'error' ? 'text-destructive' : 'text-warning')} title={label ?? undefined}>
      <span aria-hidden className={cn('size-1.5 rounded-full', status === 'error' ? 'bg-destructive' : 'bg-warning')} />
      {label && <span className="max-w-24 truncate">{label}</span>}
    </span>
  );
};

const RootRow = ({ icon, label, active, onClick, trailing, dropTarget = null, depth = 0, status, statusLabel, dim = false }: RootRowProps) => {
  const drop = useFileDropTarget(dropTarget);
  return (
    <div
      className={cn(ROW_CLASS, 'pl-1', active && ROW_ACTIVE_CLASS, dim && !active && 'opacity-60', drop.isCandidate && DROP_CANDIDATE_CLASS, drop.isOver && DROP_ACTIVE_CLASS)}
      style={depth > 0 ? { paddingLeft: `${4 + depth * 14}px` } : undefined}
      {...drop.dropProps}
    >
      <button
        type="button"
        onClick={onClick}
        data-tree-row=""
        aria-current={active ? 'page' : undefined}
        className="flex h-full min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <StatusDot status={status} label={statusLabel} />
      </button>
      {trailing}
    </div>
  );
};

const AREA_ICONS: Readonly<Record<FileAreaIconKind, typeof Folder>> = {
  library: Library,
  personal: User,
  world: Globe,
  campaign: Layers,
  folder: Folder,
  sharedDrive: HardDrive,
  drive: HardDrive,
  connection: Cloud,
  area: HardDrive,
};

const areaIcon = (kind: FileAreaIconKind | null | undefined, active: boolean) => {
  const Icon = AREA_ICONS[kind ?? 'area'] ?? HardDrive;
  return <Icon aria-hidden className={cn('size-4 shrink-0', active ? 'text-primary-emphasis' : 'text-muted-foreground')} />;
};

/** The navigator's icon of an area kind (the search groups draw the same). */
export const renderFileAreaIcon = (kind: FileAreaIconKind | null | undefined): ReactNode => areaIcon(kind, false);

/** Arrow keys, Home and End move the focus between the rows of a tree (each row is one tab stop of its own). */
const moveTreeFocus = (event: KeyboardEvent<HTMLElement>) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const target = event.target as HTMLElement;
  if (target.tagName === 'INPUT' && event.key !== 'ArrowDown') return;
  const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-tree-row]'));
  if (rows.length === 0) return;
  const index = rows.indexOf(target);
  const next =
    event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1 : event.key === 'ArrowDown' ? Math.min(rows.length - 1, index + 1) : Math.max(0, index - 1);
  event.preventDefault();
  rows[next]?.focus();
};

/**
 * The folder tree of an area: the area as the root (several areas as roots, the selected one open), folders nested and
 * collapsible (the open folder's ancestors are always open), the Trash node at the bottom. Folder writes sit in a row
 * menu; with `dragEnabled` folders drag (with their subtree) and folders and area roots take drops.
 */
export const FolderTree = ({
  areas,
  areaKey,
  folders,
  isLoading = false,
  location,
  onSelectArea,
  onNavigate,
  actions,
  writesAllowed,
  showTrash = true,
  dragEnabled = false,
  crossAreaDrops = false,
  maxFolderDepth = MAX_FOLDER_DEPTH,
  className,
  navigator,
}: FolderTreeProps) => {
  const { t } = useTranslate();
  const [expandedState, setExpandedState] = useState<ReadonlySet<string>>(new Set());
  const [navigatorFilter, setNavigatorFilter] = useState('');
  const [toggledGroups, setToggledGroups] = useState<ReadonlyMap<string, boolean>>(new Map());

  const childrenOf = useMemo(() => {
    const map = new Map<string | null, FolderView[]>();
    for (const folder of folders) {
      const parent = folder.parentId === null ? null : String(folder.parentId);
      const siblings = map.get(parent) ?? [];
      siblings.push(folder);
      map.set(parent, siblings);
    }
    for (const siblings of map.values()) siblings.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    return map;
  }, [folders]);

  // The open folder's ancestors are always expanded (a deep link shows where it is).
  const expanded = useMemo(() => {
    const next = new Set(expandedState);
    if (location.kind === 'folder') {
      for (const ancestor of folderPath(folders, location.folderId).slice(0, -1)) next.add(String(ancestor.id));
    }
    return next;
  }, [expandedState, folders, location]);

  const toggle = (folderId: string) =>
    setExpandedState(previous => {
      const next = new Set(previous);
      if (expanded.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });

  const topLevel = childrenOf.get(null) ?? [];
  const multiArea = areas.length > 1;
  const atRoot = location.kind === 'folder' && location.folderId === null;

  const folderListAt = (indent: number) => isLoading ? (
    <div className="space-y-1.5 py-1 pl-6" aria-hidden style={indent > 0 ? { paddingLeft: `${24 + indent * 14}px` } : undefined}>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-5 w-2/3" />
    </div>
  ) : topLevel.length > 0 ? (
    <ul className={cn(multiArea && 'pl-3')}>
      {topLevel.map(folder => (
        <TreeNode
          key={String(folder.id)}
          folder={folder}
          areaKey={areaKey}
          depth={1}
          childrenOf={childrenOf}
          expanded={expanded}
          onToggle={toggle}
          location={location}
          onNavigate={onNavigate}
          actions={actions}
          writesAllowed={writesAllowed}
          dragEnabled={dragEnabled}
          maxFolderDepth={maxFolderDepth}
          indent={indent}
        />
      ))}
    </ul>
  ) : null;
  const folderList = folderListAt(0);

  const rootTrailing = actions?.onCreate ? (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t('New folder')}
      title={t('New folder')}
      disabled={!writesAllowed}
      onClick={() => actions.onCreate?.(null)}
      className="size-6 shrink-0 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
    >
      <FolderPlus />
    </Button>
  ) : undefined;

  const rootIcon = (active: boolean) => (
    <HardDrive aria-hidden className={cn('size-4 shrink-0', active ? 'text-primary-emphasis' : 'text-muted-foreground')} />
  );

  if (navigator) {
    const sections = buildFileAreaTree({
      areas,
      sections: navigator.sections,
      groups: navigator.groups,
      filter: navigatorFilter,
      openAreaKey: areaKey === '' ? null : areaKey,
      toggledGroups,
      collapseAbove: navigator.collapseAbove,
    });
    const filtering = navigatorFilter.trim() !== '';
    const areaRow = (area: FileAreaRefView, depth: number) => {
      const selected = areaKey !== '' && String(area.key) === String(areaKey);
      const acceptsDrop = dragEnabled && (selected || crossAreaDrops);
      return (
        <li key={`area-${String(area.key)}`}>
          <RootRow
            icon={areaIcon(area.iconKind, selected && atRoot)}
            label={area.name}
            active={selected && atRoot}
            depth={depth}
            status={area.status}
            statusLabel={area.statusLabel}
            dim={area.status === 'warning' || area.status === 'error'}
            onClick={() => (selected ? onNavigate({ kind: 'folder', folderId: null }) : onSelectArea(area.key))}
            trailing={selected ? rootTrailing : undefined}
            dropTarget={acceptsDrop ? { areaKey: area.key, folderId: null, label: area.name } : null}
          />
          {selected && folderListAt(depth)}
        </li>
      );
    };
    return (
      <nav aria-label={t('Places', { context: 'files-navigator' })} className={cn('flex min-h-0 flex-col', className)} onKeyDown={moveTreeFocus}>
        <div className="shrink-0 px-2 pt-2">
          <label className="flex h-8 items-center gap-2 rounded-md border border-input bg-background px-2 text-[13px] text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
            <Search aria-hidden className="size-3.5 shrink-0" />
            <input
              type="search"
              value={navigatorFilter}
              onChange={event => setNavigatorFilter(event.target.value)}
              placeholder={t('Find a place …', { context: 'files-navigator' })}
              aria-label={t('Find a place', { context: 'files-navigator' })}
              className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-2">
          {navigator.onSelectOverview && !filtering && (
            <RootRow
              icon={<House aria-hidden className={cn('size-4 shrink-0', navigator.isOverviewActive ? 'text-primary-emphasis' : 'text-muted-foreground')} />}
              label={t('Overview', { context: 'files-navigator' })}
              active={navigator.isOverviewActive === true}
              onClick={navigator.onSelectOverview}
            />
          )}
          {sections.length === 0 && <p className="px-2 py-3 text-[13px] text-muted-foreground">{t('No place matches “%text%”.', { context: 'files-navigator', replacements: { text: navigatorFilter.trim() } })}</p>}
          {sections.map(section => (
            <section key={section.key} aria-label={section.label || undefined}>
              {section.label && <h3 className="px-2 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{section.label}</h3>}
              <ul className="space-y-0.5">
                {section.entries.map(entry => {
                  if (entry.kind === 'area') return areaRow(entry.area, 0);
                  const { group } = entry;
                  if (group.kind === 'connection') {
                    return (
                      <li key={`group-${group.key}`} className="pt-1">
                        <div className="flex min-w-0 items-center gap-2 px-1 py-1" title={group.detail ?? undefined}>
                          {areaIcon(group.iconKind ?? 'connection', false)}
                          <span className="flex min-w-0 flex-1 flex-col leading-tight">
                            <span className="truncate text-[13px] font-semibold text-foreground">{group.label}</span>
                            {group.detail && <span className="truncate text-[11px] text-muted-foreground">{group.detail}</span>}
                          </span>
                          <StatusDot status={group.status} label={group.statusLabel} />
                        </div>
                        <ul className="space-y-0.5">
                          {entry.areas.length > 0 ? (
                            entry.areas.map(area => areaRow(area, 1))
                          ) : (
                            <li className="py-1 pl-8 text-[12px] text-muted-foreground">{t('Nothing released yet', { context: 'files-navigator' })}</li>
                          )}
                        </ul>
                      </li>
                    );
                  }
                  const toggleGroup = () => setToggledGroups(previous => new Map(previous).set(group.key, !entry.isOpen));
                  return (
                    <li key={`group-${group.key}`}>
                      <div className={cn(ROW_CLASS, 'pl-1')}>
                        <button
                          type="button"
                          data-tree-row=""
                          onClick={toggleGroup}
                          aria-expanded={entry.isOpen}
                          className="flex h-full min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {areaIcon(group.iconKind ?? 'folder', false)}
                          <span className="min-w-0 flex-1 truncate">{group.label}</span>
                          <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums">{entry.count}</span>
                          {entry.isOpen ? <ChevronDown aria-hidden className="size-3.5 shrink-0" /> : <ChevronRight aria-hidden className="size-3.5 shrink-0" />}
                        </button>
                      </div>
                      {entry.isOpen && <ul className="space-y-0.5">{entry.areas.map(area => areaRow(area, 1))}</ul>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {navigator.footer && <div className="space-y-0.5 border-t pt-2">{navigator.footer}</div>}
        </div>
        {showTrash && areaKey !== '' && (
          <div className="shrink-0 border-t p-2">
            <RootRow
              icon={<Trash2 aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
              label={t('Trash', { context: 'files-label' })}
              active={location.kind === 'trash'}
              onClick={() => onNavigate({ kind: 'trash' })}
            />
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav aria-label={t('Folders')} className={cn('flex min-h-0 flex-col', className)} onKeyDown={moveTreeFocus}>
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
        {multiArea ? (
          <ul className="space-y-0.5">
            {areas.map(area => {
              const selected = String(area.key) === String(areaKey);
              const acceptsDrop = dragEnabled && (selected || crossAreaDrops);
              return (
                <li key={String(area.key)}>
                  <RootRow
                    icon={rootIcon(selected && atRoot)}
                    label={area.name}
                    active={selected && atRoot}
                    onClick={() => (selected ? onNavigate({ kind: 'folder', folderId: null }) : onSelectArea(area.key))}
                    trailing={selected ? rootTrailing : undefined}
                    dropTarget={acceptsDrop ? { areaKey: area.key, folderId: null, label: area.name } : null}
                  />
                  {selected && folderList}
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            <RootRow
              icon={rootIcon(atRoot)}
              label={areas[0]?.name ?? t('All files')}
              active={atRoot}
              onClick={() => onNavigate({ kind: 'folder', folderId: null })}
              trailing={rootTrailing}
              dropTarget={dragEnabled ? { areaKey, folderId: null, label: areas[0]?.name ?? t('All files') } : null}
            />
            {folderList}
          </>
        )}
      </div>
      {showTrash && (
        <div className="shrink-0 border-t p-2">
          <RootRow
            icon={<Trash2 aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
            label={t('Trash', { context: 'files-label' })}
            active={location.kind === 'trash'}
            onClick={() => onNavigate({ kind: 'trash' })}
          />
        </div>
      )}
    </nav>
  );
};
