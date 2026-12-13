'use client';

import { normalizeDddError } from '@mgamadeus/ddd-web/contract';
import { Check, Download, MoreHorizontal, Pencil, ShieldEllipsis } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { StatusBadge } from '../list/StatusBadge.tsx';
import { formatDateTime } from '../logic/pure/format.ts';
import { useConfirm } from '../logic/react/useConfirm.ts';
import { notify } from '../logic/pure/notify.ts';
import { Alert, AlertDescription, AlertTitle } from '../primitives/alert.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { Eyebrow } from '../primitives/eyebrow.tsx';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../primitives/dialog.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu.tsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select.tsx';
import { Skeleton } from '../primitives/skeleton.tsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../primitives/tooltip.tsx';
import { startFileDownload } from './fileDownload.ts';
import { FileFamilyIcon } from './FileFamilyIcon.tsx';
import type { FileManagerAdapter } from './fileManagerAdapter.ts';
import { resolveFileManagerFeatures } from './fileManagerFeatures.ts';
import { FilePreview, type FilePreviewLoaders } from './FilePreview.tsx';
import type { FilePreviewLocation } from './filePreviewLocation.ts';
import { FILE_NEWEST_VERSION_STATE, FILE_SCAN_STATUS } from './fileStatus.ts';
import { NewestVersionDetail } from './NewestVersionDetail.tsx';
import { copyFileNameOf, fileTextEditRefusalOf } from './fileTextEditing.ts';
import { FileTextEditor } from './FileTextEditor.tsx';
import { type FileViewerHeaderVariant, fileViewerHeadLayoutOf } from './fileViewerHead.ts';
import {
  FILE_FAMILY_LABELS,
  type FileDetailView,
  type FileItemId,
  type FileVersionView,
  type FileView,
  filePreviewKind,
  formatBytes,
  isFileBeingChecked,
  isFileReleased,
  newestVersionStateOf,
  sameFileId,
} from './fileView.ts';
import { useFileCheckPolling } from './useFileCheckPolling.ts';

export interface FileViewerProps extends FilePreviewLoaders {
  /** The file manager's adapter of the file's area: `useFile` reads the file with its versions, `useActions().getDownload` its content. */
  adapter: FileManagerAdapter;
  fileId: FileItemId;
  /** Controls after Download in the head (a link to the file's place in the host's screen, …). */
  actions?: ReactNode;
  /** A control before the file's name (a way back to the list the file was opened from). */
  leading?: ReactNode;
  /**
   * The reader may write here (default `false`): a text file then offers "Edit" when the adapter saves texts
   * (`saveText` + `saveTextAsCopy` with capability `versions`).
   */
  canWrite?: boolean;
  /** Writes allowed on this server (default `true`). */
  writesAllowed?: boolean;
  /** A text edit became a new version of the file (`previousVersionNumber` = the version it was made from). */
  onTextSaved?: (saved: { file: FileView; previousVersionNumber: number | null }) => void;
  /** A text edit was saved as a new file beside this one (the way out of a conflict). */
  onTextCopySaved?: (copy: FileView) => void;
  /**
   * An element outside the viewer that takes its head (name, facts, version, Edit, Download, `actions`): a host pane
   * that offers a title row (a canvas beside its close button) portals the head there, so the two never stack. Absent
   * or `null`: the head is the viewer's first row.
   */
  headerContainer?: HTMLElement | null;
  /**
   * The look of the head (`fileViewerHead.ts`): `row` (default) the compact row with labelled buttons; `title` a card
   * head — a large name over one facts line, Edit and Download as icon buttons with a tooltip, the host's `actions`
   * (icon buttons by convention) and a ⋯ menu with the version choice and `menuActions`. The `title` head never wraps.
   */
  headerVariant?: FileViewerHeaderVariant;
  /** Entries of the `title` head's ⋯ menu after the version choice (`DropdownMenuItem`s). Ignored by the `row` head. */
  menuActions?: ReactNode;
  /**
   * The `title` head's line over the name (an `Eyebrow`): the host's place of the file (`Datei · Meine Ablage › Huber`).
   * Absent: no line. Ignored by the `row` head.
   */
  eyebrow?: ReactNode;
  /**
   * Where the preview opens (`FilePreviewProps.openAt`): a search hit's page, slide or line; absent or `null` the start.
   * Read when a file's preview is shown; a viewer that cannot (a sheet, a picture) opens at the start.
   */
  openAt?: FilePreviewLocation | null;
  className?: string;
}

/** An icon-only control of the `title` head: the label is its accessible name and its tooltip. */
export const FileViewerHeadIconButton = ({
  label,
  icon,
  disabled,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button type="button" variant="ghost" size="icon" rounded="full" aria-label={label} disabled={disabled} onClick={onClick} className={HEAD_ICON_BUTTON_CLASS}>
        {icon}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/** The `title` head's icon controls: round, on the quiet tint (no grey box). */
const HEAD_ICON_BUTTON_CLASS =
  'size-[34px] bg-tint text-foreground hover:bg-tint-strong aria-expanded:bg-surface-brand aria-expanded:text-surface-brand-foreground'



/** The versions a reader may open, newest first. */
export const viewableFileVersions = (file: Pick<FileDetailView, 'versions'>): FileVersionView[] =>
  [...(file.versions ?? [])].filter(version => isFileReleased(version.scanStatus)).sort((a, b) => b.versionNumber - a.versionNumber);

const versionLabel = (version: FileVersionView, t: TranslateFn): string =>
  [
    version.isCurrent
      ? t('Version %number% (current)', { replacements: { number: version.versionNumber } })
      : t('Version %number%', { replacements: { number: version.versionNumber } }),
    formatBytes(version.sizeBytes),
    version.createdAt ? formatDateTime(version.createdAt) : null,
    version.uploadedBy ? t('by %user%', { replacements: { user: version.uploadedBy } }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

/**
 * One file on a wide surface (a canvas beside a chat, a pane): its name and facts, the preview filling the height
 * (`FilePreview layout="canvas"`), the choice of a stored version and Download. Reads through the file manager's
 * adapter, so it shows what the reader may see there and nothing else. With `canWrite` a text file (Markdown, text,
 * CSV, source) is edited in place: Save writes a new version on top of the version the edit started from; when the
 * file got a newer version meanwhile nothing is overwritten — the reader loads the newer version or saves the draft
 * as a copy. The parent gives the height (a flex column).
 */
export const FileViewer = ({
  adapter,
  fileId,
  actions: headActions,
  leading,
  canWrite = false,
  writesAllowed = true,
  onTextSaved,
  onTextCopySaved,
  loadPdfJs,
  loadCodeHighlighter,
  renderMarkdown,
  headerContainer = null,
  headerVariant = 'row',
  menuActions,
  eyebrow,
  openAt = null,
  className,
}: FileViewerProps) => {
  const { t } = useTranslate();
  const confirm = useConfirm();
  const actions = adapter.useActions();
  const features = resolveFileManagerFeatures(adapter.capabilities, actions);
  const [isChecking, setIsChecking] = useState(false);
  const refetchRef = useRef<(() => void) | undefined>(undefined);
  const pollingIntervalMs = useFileCheckPolling({ isOpen: true, isChecking, refetch: () => refetchRef.current?.() });
  const query = adapter.useFile(fileId, { pollingIntervalMs });
  refetchRef.current = query.refetch;
  const file = query.data && sameFileId(query.data.id, fileId) ? query.data : null;
  const isFileChecking = file !== null && isFileBeingChecked(file);
  useEffect(() => {
    setIsChecking(isFileChecking);
  }, [isFileChecking]);

  const [chosen, setChosen] = useState<{ fileId: string; versionId: string } | null>(null);
  const [downloading, setDownloading] = useState(false);
  // the edit of one file: the version it started from and that version's content
  const [editing, setEditing] = useState<{ fileId: string; baseVersionId: FileItemId | null; baseVersionNumber: number | null; url: string } | null>(null);
  const [startingEdit, setStartingEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState<{ text: string; message: string | null } | null>(null);
  const hasDraftRef = useRef(false);
  const noteDraft = useCallback((hasChanges: boolean) => {
    hasDraftRef.current = hasChanges;
  }, []);

  if (file === null) {
    if (query.isLoading || (!query.isError && query.data === undefined)) {
      return (
        <div className={cn('flex min-h-0 flex-1 flex-col gap-3', className)} aria-busy>
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="min-h-56 w-full flex-1 rounded-xl" />
        </div>
      );
    }
    return (
      <div className={cn('flex flex-col items-center gap-3 rounded-xl bg-tint px-6 py-8 text-center', className)}>
        <FileFamilyIcon family="OTHER" size="lg" />
        <p className="max-w-sm text-[13px] text-muted-foreground">{t('This file is not available. It was removed, or you may not open it.')}</p>
      </div>
    );
  }

  const versions = viewableFileVersions(file);
  const current = versions.find(version => version.isCurrent) ?? null;
  const chosenVersion = chosen !== null && chosen.fileId === String(file.id) ? (versions.find(version => String(version.id) === chosen.versionId) ?? null) : null;
  const shownVersion = chosenVersion ?? current;
  const showsOlderVersion = shownVersion !== null && !shownVersion.isCurrent;
  const trashed = file.deletedAt !== null && file.deletedAt !== undefined;
  const released = isFileReleased(file.scanStatus);
  const facts = [
    file.extension ? `${t(FILE_FAMILY_LABELS[file.family])} (.${file.extension})` : t(FILE_FAMILY_LABELS[file.family]),
    // a provider's native document without a version has no size: no "0 B" (as fileSizeLabelOf elsewhere)
    file.hasNoSize && shownVersion === null ? null : formatBytes(shownVersion?.sizeBytes ?? file.sizeBytes),
    file.updatedAt ? formatDateTime(file.updatedAt) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const kind = filePreviewKind(file);
  const activeEdit = editing !== null && editing.fileId === String(file.id) ? editing : null;
  const mayEdit = features.editText && canWrite && writesAllowed && fileTextEditRefusalOf(file, kind, showsOlderVersion) === null && current !== null;
  const newestState = released ? newestVersionStateOf(file) : null;

  const startEdit = async () => {
    if (current === null) return;
    setStartingEdit(true);
    try {
      const result = await actions.getDownload(file.id, { disposition: 'attachment', variant: 'PREVIEW', versionId: current.id });
      hasDraftRef.current = false;
      setEditing({ fileId: String(file.id), baseVersionId: current.id, baseVersionNumber: current.versionNumber, url: result.url });
    } catch (error) {
      notify.error(normalizeDddError(error, t('%name% could not be opened for editing', { replacements: { name: file.name } })).message);
    } finally {
      setStartingEdit(false);
    }
  };

  const leaveEdit = () => {
    hasDraftRef.current = false;
    setConflict(null);
    setEditing(null);
  };

  const cancelEdit = async (hasChanges: boolean) => {
    if (hasChanges && !(await confirm({ title: t('Discard your changes?'), description: t('Your changes to %name% are not saved.', { replacements: { name: file.name } }), confirmLabel: t('Discard changes'), confirmVariant: 'destructive' }))) {
      return;
    }
    leaveEdit();
  };

  const saveText = async (text: string) => {
    if (activeEdit === null || actions.saveText === undefined) return;
    setSaving(true);
    try {
      const result = await actions.saveText(file.id, { text, baseVersionId: activeEdit.baseVersionId });
      if (result.status === 'conflict') {
        setConflict({ text, message: result.message ?? null });
        return;
      }
      notify.success(
        isFileBeingChecked(result.file)
          ? t('Saved. The new version is shown as soon as it has been checked.')
          : t('%name% was saved as a new version', { replacements: { name: file.name } })
      );
      leaveEdit();
      setChosen(null);
      query.refetch?.();
      onTextSaved?.({ file: result.file, previousVersionNumber: activeEdit.baseVersionNumber });
    } catch (error) {
      notify.error(normalizeDddError(error, t('%name% could not be saved', { replacements: { name: file.name } })).message);
    } finally {
      setSaving(false);
    }
  };

  const saveAsCopy = async () => {
    if (conflict === null || actions.saveTextAsCopy === undefined) return;
    setSaving(true);
    try {
      const copy = await actions.saveTextAsCopy(file.id, { text: conflict.text, name: copyFileNameOf(file.name, file.extension, 1, t('copy', { context: 'file-name' })) });
      notify.success(t('Your changes were saved as %name%', { replacements: { name: copy.name } }));
      leaveEdit();
      query.refetch?.();
      onTextCopySaved?.(copy);
    } catch (error) {
      notify.error(normalizeDddError(error, t('The copy could not be saved')).message);
    } finally {
      setSaving(false);
    }
  };

  const loadNewerVersion = () => {
    leaveEdit();
    setChosen(null);
    query.refetch?.();
  };

  const download = async () => {
    setDownloading(true);
    try {
      const result = await actions.getDownload(file.id, { disposition: 'attachment', ...(showsOlderVersion ? { versionId: shownVersion.id } : {}) });
      startFileDownload(result.url, result.fileName || file.name);
    } catch (error) {
      notify.error(normalizeDddError(error, t('%name% could not be downloaded', { replacements: { name: file.name } })).message);
    } finally {
      setDownloading(false);
    }
  };

  const headLayout = fileViewerHeadLayoutOf({
    variant: headerVariant,
    versionCount: versions.length,
    hasMenuActions: menuActions !== undefined && menuActions !== null && menuActions !== false,
    isEditing: activeEdit !== null,
  });
  const shownVersionLabel =
    shownVersion === null
      ? null
      : shownVersion.isCurrent
        ? t('Version %number% (current)', { replacements: { number: shownVersion.versionNumber } })
        : t('Version %number%', { replacements: { number: shownVersion.versionNumber } });
  const titleHead = (
    // its own tooltip provider, so a host without AdminUiProvider still gets the tooltips
    <TooltipProvider delayDuration={300}>
      <header data-slot="file-viewer-header" data-variant="title" className="flex w-full min-w-0 items-start gap-3 pb-0.5">
        {leading}
        <FileFamilyIcon family={file.family} extension={file.extension} size="title" />
        <div className="min-w-0 flex-1">
          {eyebrow && (
            <Eyebrow className="mb-0.5 max-w-full text-[11px] leading-4 font-extrabold tracking-[0.12em] text-surface-brand-foreground">
              <span className="truncate">{eyebrow}</span>
            </Eyebrow>
          )}
          <h2 className="type-display truncate text-2xl leading-[30px] tracking-[-0.02em]" title={file.name}>
            {file.name}
          </h2>
          <p className="truncate text-[12.5px] leading-5 text-muted-foreground">
            {versions.length > 1 && shownVersionLabel !== null ? `${facts} · ${shownVersionLabel}` : facts}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {!released && <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} />}
          {mayEdit && activeEdit === null && (
            <FileViewerHeadIconButton label={t('Edit', { context: 'action' })} icon={<Pencil />} disabled={startingEdit} onClick={() => void startEdit()} />
          )}
          <FileViewerHeadIconButton
            label={t('Download', { context: 'action' })}
            icon={<Download />}
            disabled={!released || trashed || downloading}
            onClick={() => void download()}
          />
          {headActions}
          {headLayout.showsMenu && (
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" rounded="full" aria-label={t('More', { context: 'file-viewer-menu' })} className={HEAD_ICON_BUTTON_CLASS}>
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent>{t('More', { context: 'file-viewer-menu' })}</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end" className="max-w-80">
                {headLayout.showsVersionsInMenu && (
                  <>
                    <DropdownMenuLabel>{t('Version shown')}</DropdownMenuLabel>
                    {versions.map(version => (
                      <DropdownMenuItem
                        key={String(version.id)}
                        onSelect={() => setChosen({ fileId: String(file.id), versionId: String(version.id) })}
                      >
                        <Check className={cn(shownVersion !== null && sameFileId(version.id, shownVersion.id) ? 'opacity-100' : 'opacity-0')} />
                        <span className="truncate">{versionLabel(version, t)}</span>
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
                {headLayout.showsVersionsInMenu && headLayout.showsMenu && menuActions ? <DropdownMenuSeparator /> : null}
                {menuActions}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </header>
    </TooltipProvider>
  );

  // the head: the viewer's first row, or portalled into the host's title row (`headerContainer`)
  const head = headerVariant === 'title' ? titleHead : (
    <header data-slot="file-viewer-header" className="flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      {leading}
      <FileFamilyIcon family={file.family} extension={file.extension} size="sm" />
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="truncate text-sm leading-snug font-semibold" title={file.name}>
          {file.name}
        </h2>
        <p className="truncate text-xs text-muted-foreground">{facts}</p>
      </div>
      {!released && <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} />}
      {headLayout.showsVersionSelect && shownVersion !== null && (
        <Select value={String(shownVersion.id)} onValueChange={versionId => setChosen({ fileId: String(file.id), versionId })}>
          <SelectTrigger size="sm" aria-label={t('Version shown')} className="max-w-56">
            <SelectValue>
              {shownVersion.isCurrent
                ? t('Version %number% (current)', { replacements: { number: shownVersion.versionNumber } })
                : t('Version %number%', { replacements: { number: shownVersion.versionNumber } })}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {versions.map(version => (
              <SelectItem key={String(version.id)} value={String(version.id)}>
                {versionLabel(version, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {mayEdit && activeEdit === null && (
        <Button type="button" variant="outline" size="sm" disabled={startingEdit} onClick={() => void startEdit()}>
          <Pencil />
          {t('Edit', { context: 'action' })}
        </Button>
      )}
      <Button type="button" variant="outline" size="sm" disabled={!released || trashed || downloading} onClick={() => void download()}>
        <Download />
        {t('Download', { context: 'action' })}
      </Button>
      {headActions}
    </header>
  );

  return (
    <div data-slot="file-viewer" className={cn('flex min-h-0 flex-1 flex-col gap-3', className)}>
      {headerContainer !== null ? createPortal(head, headerContainer) : head}
      {showsOlderVersion && current !== null && (
        <Alert>
          <AlertTitle>{t('You are looking at version %number%', { replacements: { number: shownVersion.versionNumber } })}</AlertTitle>
          <AlertDescription>
            {t('The current version is %number%.', { replacements: { number: current.versionNumber } })}{' '}
            <button type="button" className="font-medium underline underline-offset-2" onClick={() => setChosen(null)}>
              {t('Show the current version')}
            </button>
          </AlertDescription>
        </Alert>
      )}
      {newestState !== null && activeEdit === null && (
        <Alert variant={newestState === 'checking' ? 'default' : 'destructive'}>
          <ShieldEllipsis />
          <AlertTitle>{t(FILE_NEWEST_VERSION_STATE[newestState].label)}</AlertTitle>
          <AlertDescription>
            {t(FILE_NEWEST_VERSION_STATE[newestState].description ?? '')}
            <NewestVersionDetail file={file} />
          </AlertDescription>
        </Alert>
      )}
      {activeEdit !== null ? (
        <FileTextEditor
          url={activeEdit.url}
          fileName={file.name}
          renderMarkdown={kind === 'markdown' ? renderMarkdown : undefined}
          isSaving={saving}
          onSave={text => void saveText(text)}
          onCancel={hasChanges => void cancelEdit(hasChanges)}
          onDirtyChange={noteDraft}
        />
      ) : headerVariant === 'title' ? (
        // the card head's preview lies on the sand stage (the paper of a document stands out on it)
        <div data-slot="file-viewer-stage" className="flex min-h-0 flex-1 flex-col rounded-(--surface-radius) bg-surface-warm p-4 sm:p-6">
          <FilePreview
            file={file}
            getDownload={actions.getDownload}
            versionId={showsOlderVersion ? shownVersion.id : undefined}
            loadPdfJs={loadPdfJs}
            loadCodeHighlighter={loadCodeHighlighter}
            renderMarkdown={renderMarkdown}
            layout="canvas"
            openAt={showsOlderVersion ? null : openAt}
          />
        </div>
      ) : (
        <FilePreview
          file={file}
          getDownload={actions.getDownload}
          versionId={showsOlderVersion ? shownVersion.id : undefined}
          loadPdfJs={loadPdfJs}
          loadCodeHighlighter={loadCodeHighlighter}
          renderMarkdown={renderMarkdown}
          layout="canvas"
          openAt={showsOlderVersion ? null : openAt}
        />
      )}
      <Dialog open={conflict !== null} onOpenChange={open => !open && !saving && setConflict(null)}>
        <DialogContent className="sm:max-w-lg" data-slot="file-text-conflict">
          <DialogHeader>
            <DialogTitle>{t('This file has a newer version')}</DialogTitle>
            <DialogDescription>
              {t('%name% was changed while you were editing. Your changes are not saved yet, and nothing was overwritten.', { replacements: { name: file.name } })}
              <span className="mt-2 block">{t('Save your changes as a copy beside the file, or load the newer version and discard yours.')}</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" disabled={saving} onClick={() => setConflict(null)}>
              {t('Keep editing')}
            </Button>
            <Button type="button" variant="outline" disabled={saving} onClick={loadNewerVersion}>
              {t('Load the newer version')}
            </Button>
            <Button type="button" disabled={saving} onClick={() => void saveAsCopy()}>
              {saving ? t('Saving…') : t('Save as a copy')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
