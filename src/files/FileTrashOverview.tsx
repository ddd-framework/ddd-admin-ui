'use client';

import { normalizeDddError } from '@mgamadeus/ddd-web/contract';
import { ArchiveRestore, History, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { DateCell } from '../list/cells.tsx';
import { EntityListBody } from '../list/EntityListBody.tsx';
import { EntityListCard } from '../list/EntityListCard.tsx';
import type { EntityListColumn } from '../list/EntityListTable.tsx';
import { formatDateTime } from '../logic/pure/format.ts';
import { notify } from '../logic/pure/notify.ts';
import { useConfirm } from '../logic/react/useConfirm.ts';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select.tsx';
import { FileFamilyIcon } from './FileFamilyIcon.tsx';
import type { FileEntriesResult } from './fileManagerAdapter.ts';
import {
  type FileTrashAreaFilter,
  type FileTrashEntryView,
  type FileTrashOverviewState,
  isTrashOriginOpenable,
  trashAreasToEmptyOf,
  trashEntriesOfFilter,
  trashOriginPathOf,
  trashOriginTargetOf,
  trashEntryCountOf,
  trashRestoreGoesToRoot,
} from './fileTrash.ts';
import type { FileAreaKey, FileItemId } from './fileView.ts';
import { formatBytes } from './fileView.ts';

const ALL_AREAS = '__all__';

export interface FileTrashOverviewProps {
  state: FileTrashOverviewState;
  /** The area filter (`null` = every area); the trash opened from an area starts with it. */
  filter: FileTrashAreaFilter;
  onFilterChange: (filter: FileTrashAreaFilter) => void;
  /** Opens an entry's original place: the area, its folder (`/Reports`, `` = root), a file to open there. */
  onOpenOrigin: (target: { areaKey: FileAreaKey; folder: string; fileId: FileItemId | null }) => void;
  restoreEntries: (entries: readonly FileTrashEntryView[]) => Promise<FileEntriesResult | void>;
  purgeEntries?: (entries: readonly FileTrashEntryView[]) => Promise<FileEntriesResult | void>;
  /** Empties one area's trash (one call per area). */
  emptyArea?: (areaKey: FileAreaKey) => Promise<unknown>;
  /** Writes are off on this server (the reason is shown on the controls). */
  writesAllowed: boolean;
  /** The reader is a partner: no final delete, no emptying (staff-only controls). */
  partner?: boolean;
}

/**
 * One trash over every area (board DS-27): what was deleted on its own in any area the reader can open — files,
 * folders and older versions — with its original place (area · folder path, opened by a click while the folder
 * exists), when and by whom, the size; an area filter (preset to the area the trash was opened from, the title then
 * names it); restore back to the original place (or the area's root when the folder is gone, and the message says
 * so); delete for good and "Empty trash" per area, only where the reader may — with every area, "Empty" reaches only
 * those and its confirmation names them.
 */
export const FileTrashOverview = ({
  state,
  filter,
  onFilterChange,
  onOpenOrigin,
  restoreEntries,
  purgeEntries,
  emptyArea,
  writesAllowed,
  partner = false,
}: FileTrashOverviewProps) => {
  const { t } = useTranslate();
  const confirm = useConfirm();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const filteredArea = filter === null ? null : (state.areas.find(area => String(area.areaKey) === String(filter)) ?? null);
  const entries = trashEntriesOfFilter(state.entries, filter);
  const { emptied, left } = trashAreasToEmptyOf(state.areas, filter);
  const retentionDays = filteredArea?.retentionDays ?? Math.max(0, ...state.areas.map(area => area.retentionDays));
  const lockedReason = writesAllowed ? undefined : t('Changes are switched off on this server.');

  const nameOf = (entry: FileTrashEntryView): string =>
    entry.kind === 'version'
      ? t('%name% · version of %date%', {
          context: 'trash-entry',
          replacements: { name: entry.name, date: entry.versionCreatedAt ? formatDateTime(entry.versionCreatedAt) : `v${entry.versionNumber ?? ''}` },
        })
      : entry.name;

  const skippedNote = (result: FileEntriesResult | void): string | null => {
    const skipped = result?.skipped ?? [];
    return skipped.length > 0
      ? t('{count, plural, one {# entry was skipped: %reason%} other {# entries were skipped: %reason%}}', {
          count: skipped.length,
          replacements: { reason: skipped[0]?.reason ?? '' },
        })
      : null;
  };

  const restore = async (entry: FileTrashEntryView) => {
    setBusyKey(entry.key);
    try {
      const result = await restoreEntries([entry]);
      const note = skippedNote(result);
      if (note) notify.error(note);
      else if (entry.kind === 'version') {
        notify.success(t('Version restored into the versions of “%name%”', { replacements: { name: entry.name } }));
      } else if (trashRestoreGoesToRoot(entry)) {
        notify.success(
          t('“%name%” restored to the top level of %area%: its folder no longer exists', { replacements: { name: entry.name, area: entry.areaName } })
        );
      } else {
        const path = trashOriginPathOf(entry);
        notify.success(
          t('“%name%” restored to %place%', { replacements: { name: entry.name, place: path === '' ? entry.areaName : `${entry.areaName} · ${path}` } })
        );
      }
    } catch (error) {
      notify.error(normalizeDddError(error, t('The entry could not be restored')).message);
    } finally {
      setBusyKey(null);
    }
  };

  const purge = async (entry: FileTrashEntryView) => {
    if (!purgeEntries) return;
    const confirmed = await confirm({
      title: entry.kind === 'version' ? t('Delete this version for good?') : t('Delete “%name%” for good?', { replacements: { name: entry.name } }),
      description: t('This cannot be undone.'),
      confirmLabel: t('Delete for good', { context: 'action' }),
      confirmVariant: 'destructive',
    });
    if (!confirmed) return;
    setBusyKey(entry.key);
    try {
      const note = skippedNote(await purgeEntries([entry]));
      if (note) notify.error(note);
      else notify.success(entry.kind === 'version' ? t('Version deleted for good') : t('“%name%” deleted for good', { replacements: { name: entry.name } }));
    } catch (error) {
      notify.error(normalizeDddError(error, t('The entry could not be deleted')).message);
    } finally {
      setBusyKey(null);
    }
  };

  const empty = async () => {
    if (!emptyArea || emptied.length === 0) return;
    const names = emptied.map(area => area.name).join(', ');
    const confirmed = await confirm({
      title: t('{count, plural, one {Empty the trash of %areas%?} other {Empty the trash of # areas?}}', { count: emptied.length, replacements: { areas: names } }),
      description: [
        t('Everything in the trash of %areas% is deleted for good. This cannot be undone.', { replacements: { areas: names } }),
        left.length > 0
          ? t('Not emptied (you may not delete there for good): %areas%', { replacements: { areas: left.map(area => area.name).join(', ') } })
          : null,
      ]
        .filter(Boolean)
        .join(' '),
      requirePhrase: t('EMPTY', { context: 'confirm-phrase' }),
      confirmLabel: t('Empty trash', { context: 'action' }),
      confirmVariant: 'destructive',
    });
    if (!confirmed) return;
    setBusyKey(ALL_AREAS);
    try {
      for (const area of emptied) await emptyArea(area.areaKey);
      notify.success(t('{count, plural, one {Trash of %areas% emptied} other {Trash of # areas emptied}}', { count: emptied.length, replacements: { areas: names } }));
    } catch (error) {
      notify.error(normalizeDddError(error, t('The trash could not be emptied')).message);
    } finally {
      setBusyKey(null);
    }
  };

  const originCell = (entry: FileTrashEntryView): ReactNode => {
    const path = trashOriginPathOf(entry);
    const label = (
      <>
        <span className="font-medium">{entry.areaName}</span>
        {path !== '' && <span className="text-muted-foreground"> · {path}</span>}
      </>
    );
    return (
      <span className="block min-w-0">
        {isTrashOriginOpenable(entry) ? (
          <button
            type="button"
            className="max-w-full truncate text-left underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
            title={entry.kind === 'version' ? t('Open the file') : t('Open the folder')}
            onClick={() => onOpenOrigin(trashOriginTargetOf(entry))}
          >
            {label}
          </button>
        ) : (
          <span className="truncate">{label}</span>
        )}
        {trashRestoreGoesToRoot(entry) && (
          <span className="block text-xs text-muted-foreground">{t('The folder no longer exists: restored to the top level of the area')}</span>
        )}
      </span>
    );
  };

  const actionsOf = (entry: FileTrashEntryView) => (
    <span className="flex justify-end gap-1">
      {entry.canRestore && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('Restore %name%', { replacements: { name: nameOf(entry) } })}
          title={lockedReason ?? t('Restore', { context: 'action' })}
          disabled={!writesAllowed || busyKey !== null}
          onClick={() => void restore(entry)}
        >
          <ArchiveRestore />
        </Button>
      )}
      {!partner && purgeEntries && entry.canPurge && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('Delete %name% for good', { replacements: { name: nameOf(entry) } })}
          title={lockedReason ?? t('Delete for good', { context: 'action' })}
          disabled={!writesAllowed || busyKey !== null}
          onClick={() => void purge(entry)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 />
        </Button>
      )}
    </span>
  );

  const nameCell = (entry: FileTrashEntryView) => (
    <span className="flex min-w-0 items-center gap-2.5">
      {entry.kind === 'version' ? (
        <History aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      ) : (
        <FileFamilyIcon family={entry.kind === 'folder' ? 'FOLDER' : (entry.family ?? 'OTHER')} extension={entry.extension ?? ''} size="row" />
      )}
      <span className="min-w-0 truncate font-medium" title={nameOf(entry)}>
        {nameOf(entry)}
      </span>
    </span>
  );

  const columns: EntityListColumn<FileTrashEntryView>[] = [
    { id: 'name', header: t('Name'), cell: nameCell, minWidth: 160 },
    { id: 'origin', header: t('Original location'), cell: originCell, minWidth: 160 },
    { id: 'deletedAt', header: t('Deleted on'), cell: entry => <DateCell value={entry.deletedAt ?? null} />, width: '136px' },
    { id: 'deletedBy', header: t('Deleted by'), cell: entry => entry.deletedBy ?? '—', width: '128px' },
    { id: 'size', header: t('Size', { context: 'file-size' }), cell: entry => formatBytes(entry.sizeBytes), width: '100px', align: 'end' },
    { id: 'actions', header: <span className="sr-only">{t('Actions', { context: 'table-column' })}</span>, cell: actionsOf, width: 'content', pin: 'end', align: 'end' },
  ];

  const title = filteredArea ? t('Trash · %area%', { replacements: { area: filteredArea.name } }) : t('Trash', { context: 'files-label' });
  return (
    <div className="flex min-w-0 flex-col gap-3" data-slot="file-trash-overview">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-title-page font-display leading-tight font-bold break-words">{title}</h1>
          {retentionDays > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              {t('Deleted entries stay here for %days% days and are then deleted for good.', { replacements: { days: retentionDays } })}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={filter === null ? ALL_AREAS : String(filter)} onValueChange={value => onFilterChange(value === ALL_AREAS ? null : value)}>
            <SelectTrigger variant="pill" aria-label={t('Area')} className="max-w-[min(20rem,calc(100vw-2rem))]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_AREAS}>{t('All areas · %count%', { replacements: { count: trashEntryCountOf(state.areas, null) } })}</SelectItem>
              {state.areas
                .filter(area => area.entryCount > 0 || String(area.areaKey) === String(filter))
                .map(area => (
                  <SelectItem key={String(area.areaKey)} value={String(area.areaKey)}>
                    {`${area.name} · ${area.entryCount}`}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {!partner && emptyArea && (
            <span className="inline-flex" title={lockedReason ?? (emptied.length === 0 && left.length > 0 ? t('You may not delete for good in these areas.') : undefined)}>
              <Button
                type="button"
                variant="destructive-outline"
                disabled={!writesAllowed || emptied.length === 0 || busyKey !== null}
                onClick={() => void empty()}
              >
                <Trash2 />
                {t('Empty trash', { context: 'action' })}
              </Button>
            </span>
          )}
        </div>
      </div>
      {state.areas.some(area => area.isCut && (filter === null || String(area.areaKey) === String(filter))) && (
        <p className="text-xs text-muted-foreground">{t('Some areas hold more in their trash than is listed here: filter by the area to see its newest entries.')}</p>
      )}
      <EntityListCard label={t('Trash', { context: 'files-label' })} isRefetching={state.isRefetching}>
        <EntityListBody
          displayMode="table"
          tableBreakpoint="md"
          columns={columns}
          items={entries}
          getRowKey={entry => entry.key}
          renderCard={({ item }) => (
            <div className={cn('flex flex-col gap-1.5 rounded-xl border bg-card p-3 text-sm')} data-row-key={item.key}>
              <div className="flex items-start justify-between gap-2">
                {nameCell(item)}
                {actionsOf(item)}
              </div>
              <div className="text-xs">{originCell(item)}</div>
              <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                <span>{item.deletedAt ? formatDateTime(item.deletedAt) : '—'}</span>
                {item.deletedBy && <span>{item.deletedBy}</span>}
                <span>{formatBytes(item.sizeBytes)}</span>
              </div>
            </div>
          )}
          isLoading={state.isLoading}
          hasMore={state.hasMore ?? false}
          isFetchingMore={state.isFetchingMore ?? false}
          onLoadMore={state.loadMore}
          emptyMessage={filteredArea ? t('The trash of this area is empty.') : t('The trash is empty.')}
          loadingMessage={t('Loading the trash')}
          error={state.error ?? undefined}
        />
      </EntityListCard>
    </div>
  );
};
