'use client';

import {
  ChevronDown,
  ChevronRight,
  Cloud,
  Copy,
  FlaskRound,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPen,
  FolderPlus,
  FolderSymlink,
  Globe,
  Handshake,
  HardDrive,
  House,
  Inbox,
  Layers,
  Library,
  Link,
  Lock,
  MoreHorizontal,
  Search,
  Trash2,
  User,
  UsersRound,
} from 'lucide-react';
import { type ComponentType, type KeyboardEvent, type ReactNode, useMemo, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../primitives/dropdown-menu.tsx';
import { CONTROL_SURFACE_CLASS } from '../primitives/fieldSurface.ts';
import { Skeleton } from '../primitives/skeleton.tsx';
import { NAV_ICON_CLASS, NAV_ROW_ACTIVE_CLASS as SHELL_NAV_ROW_ACTIVE_CLASS, NAV_ROW_CLASS as SHELL_NAV_ROW_CLASS } from '../logic/pure/navClasses.ts';
import { DROP_ACTIVE_CLASS, DROP_CANDIDATE_CLASS, type FileDropTarget, useFileDraggable, useFileDropTarget } from './fileDragAndDrop.tsx';
import { buildFileAreaTree, type FileAreaTreeEntry } from './fileAreaTree.ts';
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
  /** The navigator's Trash node also without an open area (one trash over every area: it opens on every area). */
  trashWithoutArea?: boolean;
  /** Folders drag with their subtree; folders and area roots take drops (another area's root = a move between areas). */
  dragEnabled?: boolean;
  /** Drops onto other areas' roots (capability `moveAcrossAreas`). */
  crossAreaDrops?: boolean;
  maxFolderDepth?: number;
  className?: string;
  /**
   * Draws the areas as a navigator card (board DS-11): a filter field, "Overview", sections (a heading with a count,
   * the first rows and "N more"), groups (collapsed above a count; a World with its mark) and connections (the
   * account with its logo and state dot) with their areas, each with its icon; the open area as the active pill. No
   * folders: they are walked in the folder bar and the list. Without it, several areas are plain roots.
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
  /** `false` leaves the "Overview" row out although the manager has an overview (a host that always opens an area). */
  showOverviewEntry?: boolean;
  /** Rows below the areas (a host action such as connecting another drive). */
  footer?: ReactNode;
  /** The navigator's foot, below a line at the bottom of the card (a switch such as "Show test areas"). */
  bottom?: ReactNode;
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
        data-file-folder-id={String(folder.id)}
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
  /** The area the row stands for (its context menu); absent for Overview and Trash. */
  areaKey?: FileAreaKey;
  /** A tooltip of the row (the full name, its kind, its account). */
  title?: string;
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

const RootRow = ({ icon, label, active, onClick, trailing, dropTarget = null, depth = 0, status, statusLabel, dim = false, areaKey, title }: RootRowProps) => {
  const drop = useFileDropTarget(dropTarget);
  return (
    <div
      className={cn(ROW_CLASS, 'pl-1', active && ROW_ACTIVE_CLASS, dim && !active && 'opacity-60', drop.isCandidate && DROP_CANDIDATE_CLASS, drop.isOver && DROP_ACTIVE_CLASS)}
      style={depth > 0 ? { paddingLeft: `${4 + depth * 14}px` } : undefined}
      data-file-area-key={areaKey === undefined ? undefined : String(areaKey)}
      title={title}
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

type AreaIconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

/** A provider's shared drive: a drive with two people above it (lucide has no such icon; drawn in its stroke style). */
const TeamDriveIcon: AreaIconComponent = ({ className, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
    <path d="M3 14h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M7 17.5h.01" />
    <circle cx="9" cy="6.5" r="2.5" />
    <path d="M4.8 11.5a4.3 4.3 0 0 1 8.4 0" />
    <circle cx="16.5" cy="7.5" r="2" />
    <path d="M15 11.5a3 3 0 0 1 5 0" />
  </svg>
);

const AREA_ICONS: Readonly<Record<FileAreaIconKind, AreaIconComponent>> = {
  library: Library,
  personal: User,
  world: Globe,
  campaign: Layers,
  folder: Folder,
  sharedDrive: UsersRound,
  teamDrive: TeamDriveIcon,
  sharedFolder: FolderSymlink,
  myDrive: HardDrive,
  drive: HardDrive,
  connection: Cloud,
  team: UsersRound,
  internal: Lock,
  shared: Handshake,
  inbox: Inbox,
  test: FlaskRound,
  area: HardDrive,
};

const areaIcon = (kind: FileAreaIconKind | null | undefined, className = 'text-muted-foreground', sizeClass = 'size-4') => {
  const Icon = AREA_ICONS[kind ?? 'area'] ?? HardDrive;
  return <Icon aria-hidden className={cn('shrink-0', sizeClass, className)} />;
};

/** The navigator's icon sizes, as in the main menu: 18 px on the first level, 16 px below (`NAV_ICON_CLASS`). */
const NAV_TOP_ICON_SIZE = NAV_ICON_CLASS;
const NAV_CHILD_ICON_SIZE = 'size-4 [stroke-width:1.75]';

/** The navigator's icon of an area kind (the search groups draw the same). */
export const renderFileAreaIcon = (kind: FileAreaIconKind | null | undefined): ReactNode => areaIcon(kind);

/** The navigator's 18 px mark of a group (a World's initials) on the brand surface. */
const AreaMark = ({ text }: { text: string }) => (
  <span
    aria-hidden
    className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-[6px] bg-surface-brand text-[9.5px] font-extrabold tracking-[-0.02em] text-surface-brand-foreground"
  >
    {text}
  </span>
);

/** The open / close chevron at the end of a navigator row (16 px, like the main menu's groups); turns up when open. */
const DisclosureChevron = ({ open, active = false }: { open: boolean; active?: boolean }) => (
  <ChevronDown
    aria-hidden
    className={cn(
      'size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
      active ? 'text-nav-active-icon' : 'text-muted-foreground',
      open && 'rotate-180'
    )}
  />
);

/** The inset of a navigator row: the main menu's 12 px, plus 16 px per level (a narrow step from the parent's icon). */
const navInsetOf = (depth: number): string | undefined => (depth > 0 ? `${12 + depth * 16}px` : undefined);

/** A small neutral badge after a row's name (`Test`). */
const RowBadge = ({ text }: { text: string }) => (
  <span className="inline-flex h-[18px] shrink-0 items-center rounded-full bg-tint px-1.5 text-[10.5px] font-semibold text-muted-foreground">{text}</span>
);

/** The state dot of a connection or an area (8 px): `ok` green, `warning` orange, `error` red; its label for screen readers. */
const StateDot = ({ status, label }: { status: FileAreaStatus; label?: string | null }) => (
  <span className="ml-auto flex shrink-0 items-center" title={label ?? undefined}>
    <span aria-hidden className={cn('size-2 rounded-full', status === 'error' ? 'bg-destructive' : status === 'warning' ? 'bg-warning' : 'bg-success')} />
    {label && <span className="sr-only">{label}</span>}
  </span>
);

/**
 * One row of the navigator card, as a row of the main menu (`NAV_ROW_CLASS` of the shell: 36 px, 12 px inset, icon and
 * label 12 px apart, the row radius `--nav-row-radius`): the icon on the common left edge, then the name, badge, count,
 * state dot and, for a row with children, the chevron at the end. Each level indents 16 px.
 */
const NAV_ROW_CLASS = cn(SHELL_NAV_ROW_CLASS, 'group/navrow shrink-0 whitespace-nowrap focus-visible:ring-inset motion-reduce:transition-none');
const NAV_ROW_ACTIVE_CLASS = SHELL_NAV_ROW_ACTIVE_CLASS;

/** A host's own row in the navigator (`footer`, `bottom`: "Connect a drive", a switch) takes the rows' class and icon size. */
export const FILE_NAVIGATOR_ROW_CLASS = NAV_ROW_CLASS;
export const FILE_NAVIGATOR_ICON_CLASS = NAV_ICON_CLASS;

interface NavigatorRowProps {
  depth?: number;
  /** The chevron at the end of the row (`open` / `closed`); `null` = a row without children (no chevron). */
  disclosure?: 'open' | 'closed' | null;
  icon: ReactNode;
  label: ReactNode;
  active?: boolean;
  dimmed?: boolean;
  /** A count after the label (a group's areas, a section of a few). */
  count?: number | null;
  badge?: string | null;
  /** A small icon after the label (who sees the row's area, `FileAreaGroupView.accessIconKind`). */
  accessIcon?: ReactNode;
  status?: FileAreaStatus | null;
  statusLabel?: string | null;
  onClick: () => void;
  ariaExpanded?: boolean;
  title?: string;
  areaKey?: FileAreaKey;
  dropTarget?: FileDropTarget | null;
  className?: string;
}

const NavigatorRow = ({
  depth = 0,
  disclosure = null,
  icon,
  label,
  active = false,
  dimmed = false,
  count,
  badge,
  accessIcon,
  status,
  statusLabel,
  onClick,
  ariaExpanded,
  title,
  areaKey,
  dropTarget = null,
  className,
}: NavigatorRowProps) => {
  const drop = useFileDropTarget(dropTarget);
  return (
    <button
      type="button"
      data-tree-row=""
      data-file-area-key={areaKey === undefined ? undefined : String(areaKey)}
      data-active={active ? '' : undefined}
      aria-current={active ? 'page' : undefined}
      aria-expanded={ariaExpanded}
      title={title}
      onClick={onClick}
      className={cn(
        NAV_ROW_CLASS,
        active && NAV_ROW_ACTIVE_CLASS,
        dimmed && !active && 'text-muted-foreground',
        drop.isCandidate && DROP_CANDIDATE_CLASS,
        drop.isOver && DROP_ACTIVE_CLASS,
        className
      )}
      style={{ paddingInlineStart: navInsetOf(depth) }}
      {...drop.dropProps}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {accessIcon}
      {badge && <RowBadge text={badge} />}
      {typeof count === 'number' && (
        <span className={cn('shrink-0 text-xs font-semibold tabular-nums', active ? 'text-inherit opacity-75' : 'text-muted-foreground')}>{count}</span>
      )}
      {status && status !== 'ok' && <StateDot status={status} label={statusLabel} />}
      {disclosure !== null && <DisclosureChevron open={disclosure === 'open'} active={active} />}
    </button>
  );
};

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
  trashWithoutArea = false,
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
  const [expandedSections, setExpandedSections] = useState<ReadonlySet<string>>(new Set());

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
      expandedSections,
    });
    const filtering = navigatorFilter.trim() !== '';
    const inArea = location.kind === 'folder';
    const iconClass = (active: boolean) => (active ? 'text-nav-active-icon' : 'text-muted-foreground');
    const areaRow = (area: FileAreaRefView, depth: number) => {
      const selected = areaKey !== '' && String(area.key) === String(areaKey);
      const active = selected && inArea;
      const acceptsDrop = dragEnabled && (selected || crossAreaDrops);
      const rowDepth = depth + (area.depth ?? 0);
      return (
        <li key={`area-${String(area.key)}`}>
          <NavigatorRow
            areaKey={area.key}
            title={area.tooltip ?? undefined}
            depth={rowDepth}
            icon={areaIcon(area.iconKind, iconClass(active), rowDepth > 0 ? NAV_CHILD_ICON_SIZE : NAV_TOP_ICON_SIZE)}
            label={area.name}
            active={active}
            dimmed={area.dimmed === true}
            badge={area.badge}
            status={area.status}
            statusLabel={area.statusLabel}
            onClick={() => (selected ? onNavigate({ kind: 'folder', folderId: null }) : onSelectArea(area.key))}
            dropTarget={acceptsDrop ? { areaKey: area.key, folderId: null, label: area.name } : null}
          />
        </li>
      );
    };
    const groupIcon = (group: FileAreaGroupView, fallback: FileAreaIconKind) =>
      group.iconNode ?? (group.mark ? <AreaMark text={group.mark} /> : areaIcon(group.iconKind ?? fallback, undefined, NAV_TOP_ICON_SIZE));
    const entryRow = (entry: FileAreaTreeEntry) => {
      if (entry.kind === 'area') return areaRow(entry.area, 0);
      const { group } = entry;
      const toggleGroup = () => setToggledGroups(previous => new Map(previous).set(group.key, !entry.isOpen));
      if (group.kind === 'connection') {
        // an account: a row of two lines (address, connection name) that opens and closes like a group
        return (
          <li key={`group-${group.key}`} className="mt-0.5">
            <button
              type="button"
              data-tree-row=""
              aria-expanded={entry.isOpen}
              onClick={toggleGroup}
              title={group.tooltip ?? group.detail ?? undefined}
              className={cn(NAV_ROW_CLASS, 'h-auto min-h-11 py-1 pointer-coarse:h-auto', group.dimmed && 'text-muted-foreground')}
            >
              <span className="inline-flex size-[1.125rem] shrink-0 items-center justify-center [&>svg]:size-[1.125rem]">{groupIcon(group, 'connection')}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn('truncate text-sm leading-[18px] font-semibold', !group.dimmed && 'text-foreground')}>{group.label}</span>
                {group.detail && <span className="truncate text-[11.5px] leading-[15px] font-medium text-muted-foreground">{group.detail}</span>}
              </span>
              {group.badge && <RowBadge text={group.badge} />}
              {group.status && <StateDot status={group.status} label={group.statusLabel} />}
              <DisclosureChevron open={entry.isOpen} />
            </button>
            {entry.isOpen && (
              <ul className="mt-0.5 flex flex-col gap-0.5">
                {entry.areas.length > 0 ? (
                  entry.areas.map(area => areaRow(area, 1))
                ) : (
                  <li className="py-1.5 pe-3 ps-14 text-[12px] text-muted-foreground">{t('Nothing released yet', { context: 'files-navigator' })}</li>
                )}
              </ul>
            )}
          </li>
        );
      }
      const { ownArea } = entry;
      if (ownArea) {
        // a group with its own area (a World and its shared area): the row opens the area, a chevron of its own (only
        // when the group has other areas) opens and closes the rows below
        const selected = areaKey !== '' && String(ownArea.key) === String(areaKey);
        const active = selected && inArea;
        const acceptsDrop = dragEnabled && (selected || crossAreaDrops);
        const accessIcon = group.accessIconKind ? (
          <span className="inline-flex shrink-0 items-center" title={group.accessLabel ?? undefined}>
            {areaIcon(group.accessIconKind, active ? 'text-nav-active-icon' : 'text-muted-foreground', 'size-3.5')}
            {group.accessLabel && <span className="sr-only">{group.accessLabel}</span>}
          </span>
        ) : null;
        return (
          <li key={`group-${group.key}`}>
            <div className="relative">
              <NavigatorRow
                areaKey={ownArea.key}
                title={group.tooltip ?? ownArea.tooltip ?? undefined}
                icon={group.iconNode ?? (group.mark ? <AreaMark text={group.mark} /> : areaIcon(group.iconKind ?? ownArea.iconKind ?? 'folder', iconClass(active), NAV_TOP_ICON_SIZE))}
                label={group.label}
                active={active}
                dimmed={group.dimmed === true}
                badge={group.badge}
                accessIcon={accessIcon}
                status={ownArea.status}
                statusLabel={ownArea.statusLabel}
                onClick={() => (selected ? onNavigate({ kind: 'folder', folderId: null }) : onSelectArea(ownArea.key))}
                dropTarget={acceptsDrop ? { areaKey: ownArea.key, folderId: null, label: group.label } : null}
                className={entry.isCollapsible ? 'pe-9' : undefined}
              />
              {entry.isCollapsible && (
                <button
                  type="button"
                  data-tree-row=""
                  aria-expanded={entry.isOpen}
                  aria-label={entry.isOpen ? t('Collapse %name%', { replacements: { name: group.label } }) : t('Expand %name%', { replacements: { name: group.label } })}
                  onClick={toggleGroup}
                  className="absolute end-1 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <DisclosureChevron open={entry.isOpen} active={active} />
                </button>
              )}
            </div>
            {entry.isOpen && <ul className="mt-0.5 flex flex-col gap-0.5">{entry.areas.map(area => areaRow(area, 1))}</ul>}
          </li>
        );
      }
      return (
        <li key={`group-${group.key}`}>
          <NavigatorRow
            title={group.tooltip ?? undefined}
            disclosure={entry.isOpen ? 'open' : 'closed'}
            ariaExpanded={entry.isOpen}
            icon={groupIcon(group, 'folder')}
            label={group.label}
            dimmed={group.dimmed === true}
            badge={group.badge}
            count={group.showCount === false ? null : entry.count}
            onClick={toggleGroup}
          />
          {entry.isOpen && <ul className="mt-0.5 flex flex-col gap-0.5">{entry.areas.map(area => areaRow(area, 1))}</ul>}
        </li>
      );
    };
    const showOverview = navigator.onSelectOverview !== undefined && navigator.showOverviewEntry !== false && !filtering;
    const showTrashRow = showTrash && (areaKey !== '' || trashWithoutArea);
    return (
      <nav aria-label={t('Places', { context: 'files-navigator' })} className={cn('flex min-h-0 flex-col px-2 py-2.5', className)} onKeyDown={moveTreeFocus}>
        {/* the search icon, the headings and the first-level icons share one left edge (12 px inside the card's 8 px) */}
        <label className={cn(CONTROL_SURFACE_CLASS, 'mb-2 flex h-8 shrink-0 items-center gap-3 px-3 text-[13px] text-muted-foreground focus-within:control-field-focus')}>
          <Search aria-hidden className={NAV_ICON_CLASS} />
          <input
            type="search"
            value={navigatorFilter}
            onChange={event => setNavigatorFilter(event.target.value)}
            placeholder={t('Find a place …', { context: 'files-navigator' })}
            aria-label={t('Find a place', { context: 'files-navigator' })}
            className="min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
          {showOverview && (
            <ul className="flex flex-col gap-0.5">
              <li>
                <NavigatorRow
                  icon={<House aria-hidden className={cn(NAV_ICON_CLASS, iconClass(navigator.isOverviewActive === true))} />}
                  label={t('Overview', { context: 'files-navigator' })}
                  active={navigator.isOverviewActive === true}
                  onClick={navigator.onSelectOverview ?? (() => undefined)}
                />
              </li>
            </ul>
          )}
          {sections.length === 0 && (
            <p className="px-3 py-3 text-[13px] text-muted-foreground">
              {t('No place matches “%text%”.', { context: 'files-navigator', replacements: { text: navigatorFilter.trim() } })}
            </p>
          )}
          {sections.map(section => {
            const toggleMore = () =>
              setExpandedSections(previous => {
                const next = new Set(previous);
                if (section.isMoreOpen) next.delete(section.key);
                else next.add(section.key);
                return next;
              });
            const moreCount = section.moreEntries.length;
            return (
              <section key={section.key} aria-label={section.label || undefined}>
                {section.label && (
                  <h3 className="flex items-center gap-1.5 px-3 pt-3.5 pb-[5px] text-[11px] leading-4 font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    <span className="min-w-0 flex-1 truncate">{section.label}</span>
                    {section.count !== null && <span className="shrink-0 font-semibold tracking-normal tabular-nums">{section.count}</span>}
                  </h3>
                )}
                <ul className="flex flex-col gap-0.5">
                  {section.entries.map(entryRow)}
                  {section.isMoreOpen && section.moreEntries.map(entryRow)}
                  {moreCount > 0 && (
                    <li key="more">
                      <NavigatorRow
                        icon={<span aria-hidden className="size-[1.125rem] shrink-0" />}
                        disclosure={section.isMoreOpen ? 'open' : 'closed'}
                        label={
                          section.isMoreOpen
                            ? t('Show fewer', { context: 'files-navigator' })
                            : section.moreLabel
                              ? section.moreLabel.replace('%count%', String(moreCount))
                              : t('%count% more', { context: 'files-navigator', replacements: { count: moreCount } })
                        }
                        dimmed
                        ariaExpanded={section.isMoreOpen}
                        onClick={toggleMore}
                      />
                    </li>
                  )}
                  {section.trailingEntries.map(entryRow)}
                </ul>
              </section>
            );
          })}
          {navigator.footer && <div className="mt-0.5 flex flex-col gap-0.5">{navigator.footer}</div>}
        </div>
        {(showTrashRow || navigator.bottom) && (
          <div className="mt-auto shrink-0 border-t border-border pt-1.5">
            {showTrashRow && (
              <NavigatorRow
                icon={<Trash2 aria-hidden className={cn(NAV_ICON_CLASS, iconClass(location.kind === 'trash'))} />}
                label={t('Trash', { context: 'files-label' })}
                active={location.kind === 'trash'}
                onClick={() => onNavigate({ kind: 'trash' })}
              />
            )}
            {navigator.bottom}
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
                    areaKey={area.key}
                    title={area.tooltip ?? undefined}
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
