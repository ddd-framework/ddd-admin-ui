'use client';

import {
  ArchiveRestore,
  Copy,
  Download,
  Eye,
  FileOutput,
  FileText,
  FolderInput,
  FolderOpen,
  FolderPen,
  FolderPlus,
  Info,
  Link,
  Link2,
  Settings2,
  SquareStack,
  TextCursorInput,
  Trash2,
  Upload,
} from 'lucide-react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react';

import { m } from '../i18n/store.ts';
import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { cn } from '../primitives/cn.ts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu.tsx';
import { FileTypeIcon } from './FileFamilyIcon.tsx';
import type { FileExportTarget } from './fileManagerAdapter.ts';
import { FileNameText } from './FileNameText.tsx';
import { exportActionLabelOf, filesForExportTarget } from './fileTransfers.ts';
import { folderSizeLabel } from './FolderCard.tsx';
import { type FileAreaRefView, type FileView, type FolderView, isFileReleased } from './fileView.ts';

/** Where a menu opens (viewport pixels) and which element gets the focus back when it closes. */
export interface FileMenuAnchor {
  x: number;
  y: number;
  returnFocus?: HTMLElement | null;
}

/** What a context menu acts on. */
export type FileMenuTarget =
  | { kind: 'files'; files: readonly FileView[] }
  /** A selection that holds folders (with or without files): only what fits all of them. */
  | { kind: 'entries'; files: readonly FileView[]; folders: readonly FolderView[] }
  | { kind: 'folder'; folder: FolderView }
  | { kind: 'area'; area: FileAreaRefView }
  | { kind: 'background' };

/** An entry a host adds to the menu of an area (`FileManagerProps.areaMenuActions`): settings, delete, … */
export interface FileAreaMenuAction {
  key: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** A destructive entry (red, after a separator). */
  destructive?: boolean;
}

/** The keyboard's way to a context menu: the menu key, or Shift+F10. */
export const isContextMenuKey = (event: Pick<KeyboardEvent, 'key' | 'shiftKey'>): boolean => event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');

/** The anchor of a menu opened by the keyboard: just below the start of the row. */
export const keyboardMenuAnchorOf = (element: HTMLElement): FileMenuAnchor => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + Math.min(32, rect.width / 2), y: rect.top + Math.min(rect.height, 28), returnFocus: element };
};

/** Fields and other menus keep the browser's own context menu. */
const keepsNativeMenu = (element: HTMLElement): boolean =>
  element.closest('input, textarea, select, [contenteditable="true"], [role="menu"], [role="dialog"], [data-native-context-menu]') !== null;

/**
 * The handlers of a region with context menus: a right click (or the menu key, Shift+F10) on an element the resolver
 * knows opens the menu at the pointer (below the focused row); anything else keeps the browser's menu.
 */
export const contextMenuHandlersOf = (
  resolve: (element: HTMLElement) => { target: FileMenuTarget; element: HTMLElement } | null,
  open: (anchor: FileMenuAnchor, target: FileMenuTarget) => void
) => ({
  onContextMenu: (event: ReactMouseEvent<HTMLElement>) => {
    const element = event.target as HTMLElement;
    if (keepsNativeMenu(element)) return;
    const resolved = resolve(element);
    if (!resolved) return;
    event.preventDefault();
    // a keyboard's context menu event has no pointer position: below the row then
    const fromKeyboard = event.clientX === 0 && event.clientY === 0;
    open(fromKeyboard ? keyboardMenuAnchorOf(resolved.element) : { x: event.clientX, y: event.clientY, returnFocus: resolved.element }, resolved.target);
  },
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!isContextMenuKey(event)) return;
    const element = event.target as HTMLElement;
    if (keepsNativeMenu(element)) return;
    const resolved = resolve(element);
    if (!resolved) return;
    event.preventDefault();
    open(keyboardMenuAnchorOf(element), resolved.target);
  },
});

export interface FileMenuAtPointProps {
  anchor: FileMenuAnchor | null;
  onClose: () => void;
  /** The menu's accessible name (`Actions for “Report.pdf”`). */
  label: string;
  children: ReactNode;
}

/**
 * The look of the file menus (board RB DS-18): popover radius 18, rows 34 px with radius 12, 13.5 / 500, icons 15 px.
 * On the content, so every entry of the menus below takes it.
 */
export const FILE_MENU_CONTENT_CLASS = cn(
  'w-[288px] rounded-[18px] p-1.5',
  '[&_[data-slot=dropdown-menu-item]]:min-h-[34px] [&_[data-slot=dropdown-menu-item]]:rounded-xl [&_[data-slot=dropdown-menu-item]]:py-0',
  '[&_[data-slot=dropdown-menu-item]]:gap-2.5 [&_[data-slot=dropdown-menu-item]]:text-[13.5px] [&_[data-slot=dropdown-menu-item]]:font-medium',
  "[&_[data-slot=dropdown-menu-item]_svg:not([class*='size-'])]:size-[15px] [&_[data-slot=dropdown-menu-separator]]:mx-2"
);

/** A menu at a point (the pointer of a right click, or below a row): the package's dropdown menu on an invisible anchor. */
export const FileMenuAtPoint = ({ anchor, onClose, label, children }: FileMenuAtPointProps) => (
  <DropdownMenu open={anchor !== null} onOpenChange={open => !open && onClose()}>
    <DropdownMenuTrigger asChild>
      <span
        aria-hidden
        tabIndex={-1}
        data-agent-skip=""
        style={{ position: 'fixed', left: anchor?.x ?? 0, top: anchor?.y ?? 0, width: 1, height: 1, pointerEvents: 'none' }}
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent
      align="start"
      sideOffset={2}
      collisionPadding={8}
      className={FILE_MENU_CONTENT_CLASS}
      aria-label={label}
      onCloseAutoFocus={event => {
        event.preventDefault();
        anchor?.returnFocus?.focus({ preventScroll: true });
      }}
    >
      {children}
    </DropdownMenuContent>
  </DropdownMenu>
);

/** The keyboard shortcuts the file lists answer (`FileManager`), shown on the right of their menu entries. */
export type FileMenuShortcut = 'open' | 'rename' | 'copyPath' | 'details' | 'trash' | 'selectAll';

/** Whether the viewer is on a Mac (⌘, ⌥, ⌫) or elsewhere (Ctrl, Alt, Del). Client only: the menus open after hydration. */
export const isApplePlatform = (): boolean =>
  typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');

/** The text of a shortcut as the platform writes it: `⌥⌘C` on a Mac, `Ctrl+Alt+C` (German `Strg+Alt+C`) elsewhere. */
export const fileMenuShortcutText = (shortcut: FileMenuShortcut, apple: boolean, t: TranslateFn): string => {
  const ctrl = t('Ctrl', { context: 'keyboard-key' });
  if (shortcut === 'open') return '↵';
  if (shortcut === 'rename') return 'F2';
  if (shortcut === 'copyPath') return apple ? '⌥⌘C' : `${ctrl}+Alt+C`;
  if (shortcut === 'selectAll') return apple ? '⌘A' : `${ctrl}+A`;
  if (shortcut === 'details') return apple ? '⌘I' : `${ctrl}+I`;
  return apple ? '⌘⌫' : t('Del', { context: 'keyboard-key' });
};

/** True for the key event of a shortcut (the manager's list keys). */
export const isFileShortcut = (shortcut: FileMenuShortcut, event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>, apple: boolean): boolean => {
  const command = apple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  if (shortcut === 'open') return event.key === 'Enter' && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (shortcut === 'rename') return event.key === 'F2';
  if (shortcut === 'copyPath') return command && event.altKey && (event.key.toLowerCase() === 'c' || event.key === 'ç');
  if (shortcut === 'selectAll') return command && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'a';
  if (shortcut === 'details') return command && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'i';
  return apple ? event.metaKey && event.key === 'Backspace' : event.key === 'Delete' && !event.ctrlKey && !event.metaKey;
};

/** The shortcut on the right of an entry. */
const Shortcut = ({ shortcut }: { shortcut: FileMenuShortcut }) => {
  const { t } = useTranslate();
  return <span className="ml-auto shrink-0 pl-4 text-xs font-medium text-muted-foreground">{fileMenuShortcutText(shortcut, isApplePlatform(), t)}</span>;
};

/** The head row of a menu: an icon and the name (shortened in the middle), or what a selection holds. */
export const FileMenuHead = ({ icon, children }: { icon?: ReactNode; children: ReactNode }) => (
  <DropdownMenuLabel className="flex min-w-0 items-center gap-2 px-3 pt-2 pb-1.5 text-xs font-semibold text-muted-foreground">
    {icon}
    <span className="flex min-w-0 flex-1">{children}</span>
  </DropdownMenuLabel>
);

/** What a selection of files holds, by family ("4 pictures, 1 code file"), the largest groups first, at most three. */
const FAMILY_COUNT_LABELS: Readonly<Record<FileView['family'], string>> = {
  IMAGE: m('{count, plural, one {# picture} other {# pictures}}'),
  VECTOR: m('{count, plural, one {# picture} other {# pictures}}'),
  PDF: m('{count, plural, one {# PDF} other {# PDFs}}'),
  DOCUMENT: m('{count, plural, one {# document} other {# documents}}'),
  SPREADSHEET: m('{count, plural, one {# spreadsheet} other {# spreadsheets}}'),
  PRESENTATION: m('{count, plural, one {# presentation} other {# presentations}}'),
  VIDEO: m('{count, plural, one {# video} other {# videos}}'),
  AUDIO: m('{count, plural, one {# audio file} other {# audio files}}'),
  TEXT: m('{count, plural, one {# text file} other {# text files}}'),
  CODE: m('{count, plural, one {# code file} other {# code files}}'),
  ARCHIVE: m('{count, plural, one {# archive} other {# archives}}'),
  OTHER: m('{count, plural, one {# other file} other {# other files}}'),
};

export const fileSelectionSummaryOf = (files: readonly FileView[], t: TranslateFn): string => {
  const counts = new Map<string, number>();
  for (const file of files) {
    const label = FAMILY_COUNT_LABELS[file.family];
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([label, count]) => t(label, { count }))
    .join(', ');
};

/** What the file menu can do; absent = not offered. The manager binds them to its dialogs and the adapter. */
export interface FileMenuActions {
  onOpen?: (file: FileView) => void;
  onDownload: (files: readonly FileView[]) => void;
  /** Several files download as one ZIP (the label says "Download as ZIP"). */
  downloadsAsZip?: boolean;
  /** "Download as PDF": the PDF the server renders of a document (`FileView.hasPdfRendition`); absent = not offered. */
  onDownloadPdf?: (file: FileView) => void;
  onRename?: (file: FileView) => void;
  onMove?: (files: readonly FileView[]) => void;
  /** "Copy to …" (board RB DS-18): the adapter's `copyEntries`; absent = not offered. */
  onCopyTo?: (files: readonly FileView[]) => void;
  onLink?: (files: readonly FileView[]) => void;
  exportTargets?: readonly FileExportTarget[];
  onExport?: (files: readonly FileView[], target: FileExportTarget) => void;
  onCopyPath?: (file: FileView) => void;
  onCopyLink?: (file: FileView) => void;
  /** "Details" of one file: its drawer with the facts and the activity (⌘I). */
  onDetails?: (file: FileView) => void;
  onTrash?: (files: readonly FileView[]) => void;
  onRestore?: (files: readonly FileView[]) => void;
  onPurge?: (files: readonly FileView[]) => void;
}

export interface FileMenuItemsProps {
  files: readonly FileView[];
  actions: FileMenuActions;
  inTrash: boolean;
  /** The reader may write here; without it the writes are left out. */
  canWrite: boolean;
  /** Writes are allowed on this server; without it the writes are switched off. */
  writesAllowed: boolean;
  /** Without a trash "Delete" removes for good. */
  hasTrash: boolean;
}

/** An export target's entry: the count of what it takes, and a second line naming what it skips (or why it is off). */
const ExportItem = ({
  target,
  files,
  writeOff,
  onSelect,
}: {
  target: FileExportTarget;
  files: readonly FileView[];
  writeOff: boolean;
  onSelect: () => void;
}) => {
  const { t } = useTranslate();
  const accepted = filesForExportTarget(target, files);
  const skipped = files.filter(file => !accepted.includes(file));
  const none = accepted.length === 0;
  const skippedLine =
    skipped.length === 0
      ? null
      : skipped.length <= 2
        ? t('{count, plural, one {%names% is skipped} other {%names% are skipped}}', {
            count: skipped.length,
            replacements: { names: skipped.map(file => file.name).join(', ') },
          })
        : t('{count, plural, one {# file is skipped} other {# files are skipped}}', { count: skipped.length });
  const reason = none ? t('Nothing in the selection fits', { context: 'file-export' }) : skippedLine;
  const second = [reason, target.acceptHint ? t(target.acceptHint) : null].filter(Boolean).join(' · ');
  return (
    <DropdownMenuItem disabled={writeOff || none} onSelect={onSelect} className={second ? 'h-auto! items-start py-[7px]!' : undefined}>
      {target.icon ?? <FileOutput className={second ? 'mt-0.5' : undefined} />}
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold">{none ? t(target.label) : exportActionLabelOf(target, accepted.length, files.length, t)}</span>
        {second && <span className="text-xs leading-4 font-normal whitespace-normal text-muted-foreground">{second}</span>}
      </span>
    </DropdownMenuItem>
  );
};

/** The entries of a file's menu (one file), or of a selection (several): open, download, the writes, copy, delete. */
export const FileMenuItems = ({ files, actions, inTrash, canWrite, writesAllowed, hasTrash }: FileMenuItemsProps) => {
  const { t } = useTranslate();
  const single = files.length === 1 ? files[0] : undefined;
  const writeOff = !writesAllowed;
  const head = single ? (
    <FileMenuHead icon={<FileTypeIcon family={single.family} extension={single.extension} size="xs" />}>
      <FileNameText name={single.name} />
    </FileMenuHead>
  ) : (
    <FileMenuHead>
      <span className="truncate">
        {t('{count, plural, one {# file selected} other {# files selected}}', { count: files.length })}
        {` · ${fileSelectionSummaryOf(files, t)}`}
      </span>
    </FileMenuHead>
  );
  if (inTrash) {
    if (!canWrite) return <DropdownMenuLabel className="text-muted-foreground">{t('You may not change the trash.')}</DropdownMenuLabel>;
    return (
      <>
        {head}
        {actions.onRestore && (
          <DropdownMenuItem disabled={writeOff} onSelect={() => actions.onRestore?.(files)}>
            <ArchiveRestore />
            {t('Restore', { context: 'action' })}
          </DropdownMenuItem>
        )}
        {actions.onPurge && (
          <DropdownMenuItem variant="destructive" disabled={writeOff} onSelect={() => actions.onPurge?.(files)}>
            <Trash2 />
            {t('Delete permanently')}
          </DropdownMenuItem>
        )}
      </>
    );
  }
  const releasedCount = files.filter(file => isFileReleased(file.scanStatus)).length;
  // a target appears for one file only when it takes it; for a selection it stays, switched off with its reason
  const exportTargets = (actions.onExport ? (actions.exportTargets ?? []) : []).filter(target => !single || filesForExportTarget(target, files).length > 0);
  const pdfFile = single && actions.onDownloadPdf && single.hasPdfRendition === true && single.family !== 'PDF' && isFileReleased(single.scanStatus) ? single : undefined;
  const writes = canWrite && (actions.onMove || actions.onCopyTo || actions.onLink || (single && actions.onRename && !single.detailsReadOnly));
  return (
    <>
      {head}
      {single && actions.onOpen && (
        <DropdownMenuItem onSelect={() => actions.onOpen?.(single)}>
          <Eye />
          {t('Open', { context: 'file-action' })}
          <Shortcut shortcut="open" />
        </DropdownMenuItem>
      )}
      <DropdownMenuItem disabled={releasedCount === 0} onSelect={() => actions.onDownload(files)}>
        <Download />
        {!single && actions.downloadsAsZip
          ? t('Download as ZIP')
          : single || releasedCount === files.length
            ? t('Download', { context: 'action' })
            : t('Download %count% of them', { replacements: { count: releasedCount } })}
      </DropdownMenuItem>
      {pdfFile && (
        <DropdownMenuItem onSelect={() => actions.onDownloadPdf?.(pdfFile)}>
          <FileText />
          {t('Download as PDF')}
        </DropdownMenuItem>
      )}
      {writes && <DropdownMenuSeparator />}
      {canWrite && single && actions.onRename && !single.detailsReadOnly && (
        <DropdownMenuItem disabled={writeOff} onSelect={() => actions.onRename?.(single)}>
          <TextCursorInput />
          {t('Rename', { context: 'action' })}
          <Shortcut shortcut="rename" />
        </DropdownMenuItem>
      )}
      {canWrite && actions.onMove && (
        <DropdownMenuItem disabled={writeOff} onSelect={() => actions.onMove?.(files)}>
          <FolderInput />
          {t('Move to …', { context: 'file-action' })}
        </DropdownMenuItem>
      )}
      {canWrite && actions.onCopyTo && (
        <DropdownMenuItem disabled={writeOff} onSelect={() => actions.onCopyTo?.(files)}>
          <SquareStack />
          {t('Copy to …', { context: 'file-action' })}
        </DropdownMenuItem>
      )}
      {canWrite && actions.onLink && (
        <DropdownMenuItem disabled={writeOff} onSelect={() => actions.onLink?.(files)}>
          <Link2 />
          {t('Edit links')}
        </DropdownMenuItem>
      )}
      {exportTargets.length > 0 && <DropdownMenuSeparator />}
      {exportTargets.map(target => (
        <ExportItem key={target.key} target={target} files={files} writeOff={writeOff} onSelect={() => actions.onExport?.(files, target)} />
      ))}
      {single && (actions.onCopyPath || actions.onCopyLink || actions.onDetails) && <DropdownMenuSeparator />}
      {single && actions.onCopyLink && (
        <DropdownMenuItem onSelect={() => actions.onCopyLink?.(single)}>
          <Link />
          {t('Copy link')}
        </DropdownMenuItem>
      )}
      {single && actions.onCopyPath && (
        <DropdownMenuItem onSelect={() => actions.onCopyPath?.(single)}>
          <Copy />
          {t('Copy path')}
          <Shortcut shortcut="copyPath" />
        </DropdownMenuItem>
      )}
      {single && actions.onDetails && (
        <DropdownMenuItem onSelect={() => actions.onDetails?.(single)}>
          <Info />
          {t('Details', { context: 'file-action' })}
          <Shortcut shortcut="details" />
        </DropdownMenuItem>
      )}
      {canWrite && actions.onTrash && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={writeOff} onSelect={() => actions.onTrash?.(files)}>
            <Trash2 />
            {/* one line, cut at the end (board RB DS-19) */}
            <span className="min-w-0 truncate">
              {single
                ? hasTrash
                  ? t('Move to the trash')
                  : t('Delete', { context: 'action' })
                : hasTrash
                  ? t('{count, plural, one {Move # entry to the trash} other {Move # entries to the trash}}', { count: files.length })
                  : t('{count, plural, one {Delete # entry} other {Delete # entries}}', { count: files.length })}
            </span>
            <Shortcut shortcut="trash" />
          </DropdownMenuItem>
        </>
      )}
    </>
  );
};

export interface EntriesMenuItemsProps {
  files: readonly FileView[];
  folders: readonly FolderView[];
  /** Downloads the selection: one ZIP with the folders (`downloadsAsZip`), else its files one by one. */
  onDownload?: (files: readonly FileView[], folders: readonly FolderView[]) => void;
  /** "Download as ZIP": the download takes the folders along. */
  downloadsAsZip?: boolean;
  onMove?: () => void;
  /** "Copy to …" of the selection; absent = not offered. */
  onCopyTo?: () => void;
  onDelete?: () => void;
  /** Copies the paths of the selection, one per line. */
  onCopyPaths?: () => void;
  /** Without a trash "Delete" removes for good. */
  hasTrash: boolean;
  writesAllowed: boolean;
}

/** The menu of a selection with folders: what fits every entry (download, move, copy the paths, delete). */
export const EntriesMenuItems = ({ files, folders, onDownload, downloadsAsZip = false, onMove, onCopyTo, onDelete, onCopyPaths, hasTrash, writesAllowed }: EntriesMenuItemsProps) => {
  const { t } = useTranslate();
  const releasedFiles = files.filter(file => isFileReleased(file.scanStatus));
  const count = files.length + folders.length;
  return (
    <>
      <FileMenuHead>
        <span className="truncate">
          {files.length === 0
            ? t('{count, plural, one {# folder selected} other {# folders selected}}', { count: folders.length })
            : t('%folders%, %files% selected', {
                context: 'file-selection',
                replacements: {
                  folders: t('{count, plural, one {# folder} other {# folders}}', { count: folders.length }),
                  files: t('{count, plural, one {# file} other {# files}}', { count: files.length }),
                },
              })}
        </span>
      </FileMenuHead>
      {onDownload && (downloadsAsZip || releasedFiles.length > 0) && (
        <DropdownMenuItem onSelect={() => onDownload(downloadsAsZip ? files : releasedFiles, downloadsAsZip ? folders : [])}>
          <Download />
          {downloadsAsZip ? t('Download as ZIP') : t('{count, plural, one {Download # file} other {Download # files}}', { count: releasedFiles.length })}
        </DropdownMenuItem>
      )}
      {onMove && (
        <DropdownMenuItem disabled={!writesAllowed} onSelect={onMove}>
          <FolderInput />
          {t('Move to …', { context: 'file-action' })}
        </DropdownMenuItem>
      )}
      {onCopyTo && (
        <DropdownMenuItem disabled={!writesAllowed} onSelect={onCopyTo}>
          <SquareStack />
          {t('Copy to …', { context: 'file-action' })}
        </DropdownMenuItem>
      )}
      {onCopyPaths && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onCopyPaths}>
            <Copy />
            {t('Copy paths')}
          </DropdownMenuItem>
        </>
      )}
      {onDelete && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={!writesAllowed} onSelect={onDelete}>
            <Trash2 />
            <span className="min-w-0 truncate">
              {hasTrash
                ? t('{count, plural, one {Move # entry to the trash} other {Move # entries to the trash}}', { count })
                : t('{count, plural, one {Delete # entry} other {Delete # entries}}', { count })}
            </span>
            <Shortcut shortcut="trash" />
          </DropdownMenuItem>
        </>
      )}
    </>
  );
};

export interface FolderMenuItemsProps {
  folder: FolderView;
  onOpen: () => void;
  /** New subfolder; `null` while the depth limit is reached. */
  onCreate?: (() => void) | null;
  /** "Upload files here" into this folder; `null` = offered but off (no upload here); absent = not offered. */
  onUpload?: (() => void) | null;
  /** "Download as ZIP" of the folder with everything in it; absent = not offered. */
  onDownload?: () => void;
  onRename?: () => void;
  onMove?: () => void;
  onCopyPath?: () => void;
  onCopyLink?: () => void;
  onDelete?: () => void;
  writesAllowed: boolean;
  /** The trash takes the folder (the label "Move to the trash"); default `false`: "Delete folder". */
  hasTrash?: boolean;
}

/** The entries of a folder's menu: open, new subfolder, download as ZIP, rename, move, copy path / link, delete. */
export const FolderMenuItems = ({
  folder,
  onOpen,
  onCreate,
  onUpload,
  onDownload,
  onRename,
  onMove,
  onCopyPath,
  onCopyLink,
  onDelete,
  writesAllowed,
  hasTrash = false,
}: FolderMenuItemsProps) => {
  const { t } = useTranslate();
  const writeOff = !writesAllowed;
  const content = folderSizeLabel(folder, t);
  return (
    <>
      <FileMenuHead icon={<FileTypeIcon family="FOLDER" size="xs" />}>
        <FileNameText name={folder.name} />
        {content && <span className="shrink-0 whitespace-pre">{` · ${content}`}</span>}
      </FileMenuHead>
      <DropdownMenuItem onSelect={onOpen}>
        <FolderOpen />
        {t('Open', { context: 'file-action' })}
        <Shortcut shortcut="open" />
      </DropdownMenuItem>
      {onCreate !== undefined && (
        <DropdownMenuItem disabled={writeOff || onCreate === null} onSelect={() => onCreate?.()}>
          <FolderPlus />
          {t('New subfolder')}
        </DropdownMenuItem>
      )}
      {onUpload !== undefined && (
        <DropdownMenuItem disabled={writeOff || onUpload === null} onSelect={() => onUpload?.()}>
          <Upload />
          {t('Upload files here')}
        </DropdownMenuItem>
      )}
      {onDownload && (
        <DropdownMenuItem onSelect={onDownload}>
          <Download />
          {t('Download as ZIP')}
        </DropdownMenuItem>
      )}
      {(onRename || onMove || onCopyPath || onCopyLink) && <DropdownMenuSeparator />}
      {onRename && (
        <DropdownMenuItem disabled={writeOff} onSelect={onRename}>
          <FolderPen />
          {t('Rename', { context: 'folder-action' })}
          <Shortcut shortcut="rename" />
        </DropdownMenuItem>
      )}
      {onMove && (
        <DropdownMenuItem disabled={writeOff} onSelect={onMove}>
          <FolderInput />
          {t('Move to …', { context: 'file-action' })}
        </DropdownMenuItem>
      )}
      {onCopyLink && (
        <DropdownMenuItem onSelect={onCopyLink}>
          <Link />
          {t('Copy link')}
        </DropdownMenuItem>
      )}
      {onCopyPath && (
        <DropdownMenuItem onSelect={onCopyPath}>
          <Copy />
          {t('Copy path')}
          <Shortcut shortcut="copyPath" />
        </DropdownMenuItem>
      )}
      {onDelete && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={writeOff} onSelect={onDelete}>
            <Trash2 />
            {hasTrash ? t('Move to the trash') : t('Delete folder')}
            <Shortcut shortcut="trash" />
          </DropdownMenuItem>
        </>
      )}
    </>
  );
};

export interface AreaMenuItemsProps {
  onOpen: () => void;
  /** "Area settings" (the host's settings slot); absent = none. */
  onSettings?: () => void;
  onCopyLink?: () => void;
  /** The host's entries (`FileManagerProps.areaMenuActions`). */
  hostActions?: readonly FileAreaMenuAction[];
}

/** The entries of an area's menu (the navigator's rows): open, settings, copy link, the host's entries. */
export const AreaMenuItems = ({ onOpen, onSettings, onCopyLink, hostActions = [] }: AreaMenuItemsProps) => {
  const { t } = useTranslate();
  const plain = hostActions.filter(action => !action.destructive);
  const destructive = hostActions.filter(action => action.destructive);
  return (
    <>
      <DropdownMenuItem onSelect={onOpen}>
        <FolderOpen />
        {t('Open', { context: 'file-action' })}
      </DropdownMenuItem>
      {onCopyLink && (
        <DropdownMenuItem onSelect={onCopyLink}>
          <Link />
          {t('Copy link')}
        </DropdownMenuItem>
      )}
      {(onSettings || plain.length > 0) && <DropdownMenuSeparator />}
      {onSettings && (
        <DropdownMenuItem onSelect={onSettings}>
          <Settings2 />
          {t('Area settings')}
        </DropdownMenuItem>
      )}
      {plain.map(action => (
        <DropdownMenuItem key={action.key} disabled={action.disabled} onSelect={action.onSelect}>
          {action.icon}
          {action.label}
        </DropdownMenuItem>
      ))}
      {destructive.length > 0 && <DropdownMenuSeparator />}
      {destructive.map(action => (
        <DropdownMenuItem key={action.key} variant="destructive" disabled={action.disabled} onSelect={action.onSelect}>
          {action.icon ?? <Trash2 />}
          {action.label}
        </DropdownMenuItem>
      ))}
    </>
  );
};

export interface BackgroundMenuItemsProps {
  onCreateFolder?: (() => void) | null;
  onUpload?: (() => void) | null;
  onCopyPath?: () => void;
  writesAllowed: boolean;
}

/** The entries of the list's empty space: new folder, upload, copy the folder's path. */
export const BackgroundMenuItems = ({ onCreateFolder, onUpload, onCopyPath, writesAllowed }: BackgroundMenuItemsProps) => {
  const { t } = useTranslate();
  return (
    <>
      {onCreateFolder !== undefined && (
        <DropdownMenuItem disabled={!writesAllowed || onCreateFolder === null} onSelect={() => onCreateFolder?.()}>
          <FolderPlus />
          {t('New folder')}
        </DropdownMenuItem>
      )}
      {onUpload !== undefined && (
        <DropdownMenuItem disabled={!writesAllowed || onUpload === null} onSelect={() => onUpload?.()}>
          <Upload />
          {t('Upload files')}
        </DropdownMenuItem>
      )}
      {onCopyPath && (
        <>
          {(onCreateFolder !== undefined || onUpload !== undefined) && <DropdownMenuSeparator />}
          <DropdownMenuItem onSelect={onCopyPath}>
            <Copy />
            {t('Copy path')}
          </DropdownMenuItem>
        </>
      )}
    </>
  );
};
