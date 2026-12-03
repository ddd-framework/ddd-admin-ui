'use client';

import { AlertTriangle, Check, ChevronDown, ChevronRight, Download, FolderOpen, Loader2 } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';

import { m } from '../i18n/store.ts';
import { useTranslate } from '../i18n/useTranslate.ts';
import { DateCell } from '../list/cells.tsx';
import { FilterDateRange, type FilterOption, FilterSelect } from '../list/filters.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { useLinkComponent } from '../primitives/link.tsx';
import { SegmentedControl } from '../primitives/segmented-control.tsx';
import { Skeleton } from '../primitives/skeleton.tsx';
import { FILE_AREA_SEARCH_SIZES, type FileAreaSearchRequest, type FileAreaSearchStatus } from './fileAreaSearch.ts';
import { FileFamilyIcon } from './FileFamilyIcon.tsx';
import { FILE_FAMILIES, FILE_FAMILY_LABELS, type FileAreaIconKind, type FileAreaKey, type FileView, formatBytes, safeHttpsLinkOf } from './fileView.ts';

/** One hit of a search over areas. */
export interface FileAreaSearchHitView {
  file: FileView;
  /** The folder the file lies in, as the reader reads it (`Templates / Texts`; `''` = the area's root). */
  folderPath: string;
  /** The folder as the manager's URL names it (`/Templates/Texts`), to open it ("Show in folder"). */
  folderParam: string;
  /** Where the words were found in the content (plain text; `<mark>`-free). */
  snippet?: string | null;
  /** The type as the area names it (`Google Docs`); default the file family. */
  typeLabel?: string | null;
  /** Downloads the file through the host (absent: no download button). */
  onDownload?: () => void;
}

/** One area of a search over areas, as the host's search hook answers it. */
export interface FileAreaSearchGroupView {
  areaKey: FileAreaKey;
  name: string;
  /** Where the area is (`Ours`, `Google Drive · anna@example.org · Shared drive`). */
  origin?: string | null;
  iconKind?: FileAreaIconKind | null;
  /** A mark of the provider drawn instead of the icon. */
  mark?: ReactNode;
  status: FileAreaSearchStatus;
  hits: readonly FileAreaSearchHitView[];
  hasMore: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  /** Why it answered nothing (`unavailable`, `error`), or what it could not do (a filter it did not apply). */
  note?: string | null;
  /** A next step under the note (`Reconnect`): an app path of the host, rendered with the provider's link component. */
  action?: { label: string; href: string } | null;
}

/** What the host's search hook answers (`FileAreaSearchOptions.useAreaSearch`). */
export interface FileAreaSearchState {
  groups: readonly FileAreaSearchGroupView[];
}

/** A search over every area of the manager (`FileManagerProps.areaSearch`). */
export interface FileAreaSearchOptions {
  /** The scopes, the first is the default (`All places`, `Ours`, `Connected drives`); absent: no scope control. */
  scopes?: readonly { key: string; label: string }[];
  /**
   * The search: called on every render with the request (`null` while nothing is searched); its identity must stay
   * stable (module scope or `useMemo`). The host asks each area on its own and answers the groups as they arrive.
   */
  useAreaSearch: (request: FileAreaSearchRequest | null) => FileAreaSearchState;
  /** The switch "Also in the file content" (default shown, on). */
  contentSearch?: boolean;
}

const SIZE_OPTIONS: readonly FilterOption[] = [
  { value: 'small', label: m('Up to 1 MB', { context: 'file-search-size' }) },
  { value: 'medium', label: m('1 to 25 MB', { context: 'file-search-size' }) },
  { value: 'large', label: m('Over 25 MB', { context: 'file-search-size' }) },
];

/** The URL values of the search (`FileManager` keeps them with its other keys). */
export interface FileAreaSearchValues {
  q: string;
  scope: string;
  family: string;
  from: string;
  to: string;
  size: string;
  /** `'0'` = content search off. */
  content: string;
}

/** The request of the search values (`null` without words or a filter). */
export const fileAreaSearchRequestOf = (values: FileAreaSearchValues, options: FileAreaSearchOptions | undefined): FileAreaSearchRequest | null => {
  if (!options) return null;
  const family = (FILE_FAMILIES as readonly string[]).includes(values.family) ? (values.family as FileAreaSearchRequest['family']) : undefined;
  const size = values.size in FILE_AREA_SEARCH_SIZES ? FILE_AREA_SEARCH_SIZES[values.size as keyof typeof FILE_AREA_SEARCH_SIZES] : undefined;
  const scopeKeys = (options.scopes ?? []).map(scope => scope.key);
  const request: FileAreaSearchRequest = {
    q: values.q.trim(),
    scope: scopeKeys.includes(values.scope) ? values.scope : (scopeKeys[0] ?? ''),
    inContent: options.contentSearch !== false && values.content !== '0',
    ...(family ? { family } : {}),
    ...(values.from ? { changedFrom: values.from } : {}),
    ...(values.to ? { changedTo: values.to } : {}),
    ...(size ?? {}),
  };
  const isActive = request.q !== '' || family !== undefined || values.from !== '' || values.to !== '' || size !== undefined;
  return isActive ? request : null;
};

export interface FileAreaSearchResultsProps {
  options: FileAreaSearchOptions;
  values: FileAreaSearchValues;
  onChange: (key: keyof FileAreaSearchValues, value: string) => void;
  state: FileAreaSearchState;
  /** Opens a hit in its folder with its details. */
  onOpenHit: (group: FileAreaSearchGroupView, hit: FileAreaSearchHitView) => void;
  /** Draws an area's icon (the navigator's). */
  renderAreaIcon: (iconKind: FileAreaIconKind | null | undefined) => ReactNode;
}

const STATUS_COUNT_CLASS = 'shrink-0 text-[12px] font-semibold text-muted-foreground tabular-nums';

/**
 * The result of a search over areas: scope, filters and the content switch on top, a summary line (hits, areas with
 * hits, areas still searching, areas not searched), then one group per area with its origin, its hits, "load more" of
 * its own, and what it could not do. An area that is still searching shows a spinner; nothing waits for it.
 */
export const FileAreaSearchResults = ({ options, values, onChange, state, onOpenHit, renderAreaIcon }: FileAreaSearchResultsProps) => {
  const { t } = useTranslate();
  const LinkComponent = useLinkComponent();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const familyOptions = useMemo<FilterOption[]>(() => FILE_FAMILIES.map(value => ({ value, label: FILE_FAMILY_LABELS[value] })), []);
  const scopes = options.scopes ?? [];
  const scope = scopes.some(entry => entry.key === values.scope) ? values.scope : (scopes[0]?.key ?? '');
  const hitCount = state.groups.reduce((sum, group) => sum + group.hits.length, 0);
  const withHits = state.groups.filter(group => group.hits.length > 0).length;
  const searching = state.groups.filter(group => group.status === 'searching').length;
  const notSearched = state.groups.filter(group => group.status === 'unavailable' || group.status === 'error').length;
  const contentOn = options.contentSearch !== false && values.content !== '0';

  return (
    <div className="flex flex-col gap-3" data-slot="file-area-search">
      <div className="flex flex-wrap items-center gap-2">
        {scopes.length > 1 && (
          <SegmentedControl
            aria-label={t('Where to search', { context: 'file-search' })}
            value={scope}
            onValueChange={value => onChange('scope', value === scopes[0]?.key ? '' : value)}
            options={scopes.map(entry => ({ value: entry.key, label: entry.label }))}
            translate={false}
          />
        )}
      </div>
      {/* the filters in a row of their own: they wrap together on a phone, never one of them alone */}
      <div className="flex flex-wrap items-end gap-2">
        <FilterSelect label={t('Type', { context: 'file-type' })} allLabel={t('All types')} options={familyOptions} value={values.family} onChange={value => onChange('family', value)} />
        <FilterDateRange
          label={t('Changed', { context: 'file-date' })}
          from={values.from}
          to={values.to}
          onFromChange={value => onChange('from', value)}
          onToChange={value => onChange('to', value)}
        />
        <FilterSelect label={t('Size', { context: 'file-size' })} allLabel={t('Any size', { context: 'file-search-size' })} options={SIZE_OPTIONS} value={values.size} onChange={value => onChange('size', value)} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]" role="status" aria-live="polite">
        <span>
          <b>{t('{count, plural, one {# hit} other {# hits}}', { count: hitCount, context: 'file-search' })}</b>{' '}
          {t('in %found% of %all% places', { context: 'file-search', replacements: { found: withHits, all: state.groups.length } })}
        </span>
        {searching > 0 && (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Loader2 aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />
            {t('{count, plural, one {# place is still searching} other {# places are still searching}}', { count: searching, context: 'file-search' })}
          </span>
        )}
        {notSearched > 0 && (
          <span className="flex items-center gap-1.5 text-warning">
            <AlertTriangle aria-hidden className="size-3.5" />
            {t('{count, plural, one {# place not searched} other {# places not searched}}', { count: notSearched, context: 'file-search' })}
          </span>
        )}
        <span className="grow" />
        {options.contentSearch !== false && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={contentOn}
            onClick={() => onChange('content', contentOn ? '0' : '')}
            className={cn(contentOn && 'border-primary bg-accent text-foreground')}
          >
            {contentOn && <Check aria-hidden />}
            {t('Also search in the file content', { context: 'file-search' })}
          </Button>
        )}
      </div>
      {state.groups.length === 0 && <p className="py-8 text-center text-[13px] text-muted-foreground">{t('No place to search.', { context: 'file-search' })}</p>}
      {state.groups.map(group => {
        const key = String(group.areaKey);
        const isClosed = collapsed.has(key);
        const toggle = () =>
          setCollapsed(previous => {
            const next = new Set(previous);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
          });
        // an app path (`/…`) or an https address of the host; nothing else becomes a link
        const action = group.action && (group.action.href.startsWith('/') || safeHttpsLinkOf(group.action.href) !== null) ? group.action : null;
        return (
          <section key={key} className="surface overflow-hidden rounded-xl" aria-label={group.name} data-area-key={key}>
            <button type="button" onClick={toggle} aria-expanded={!isClosed} className="flex w-full min-w-0 items-center gap-2 px-3 py-2.5 text-left hover:bg-foreground/5">
              {isClosed ? <ChevronRight aria-hidden className="size-4 shrink-0" /> : <ChevronDown aria-hidden className="size-4 shrink-0" />}
              {group.mark ?? renderAreaIcon(group.iconKind)}
              {/* name and origin side by side; on a phone the origin goes below, so the name keeps its room */}
              <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2">
                <b className="truncate text-[14px]">{group.name}</b>
                {group.origin && <span className="min-w-0 truncate text-[12.5px] text-muted-foreground">{group.origin}</span>}
              </span>
              {group.status === 'searching' ? (
                <span className={cn(STATUS_COUNT_CLASS, 'flex items-center gap-1.5')}>
                  <Loader2 aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />
                  {t('searching …', { context: 'file-search' })}
                </span>
              ) : group.status === 'done' ? (
                <span className={STATUS_COUNT_CLASS}>{t('{count, plural, one {# hit} other {# hits}}', { count: group.hits.length, context: 'file-search' })}</span>
              ) : null}
            </button>
            {!isClosed && (
              <div className="border-t">
                {group.status === 'searching' && (
                  <div className="space-y-2 p-3" aria-hidden>
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                )}
                {group.hits.map(hit => (
                  <div key={String(hit.file.id)} className="flex min-w-0 items-center gap-3 border-b px-3 py-2 last:border-b-0">
                    <FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="sm" />
                    <button type="button" onClick={() => onOpenHit(group, hit)} className="flex min-w-0 flex-1 flex-col text-left">
                      <span className="truncate text-[13.5px] font-semibold">{hit.file.name}</span>
                      <span className="truncate text-[12px] text-muted-foreground">{hit.folderPath || group.name}</span>
                      {hit.snippet && <span className="truncate text-[12px] text-muted-foreground">{t('In the content: “%text%”', { context: 'file-search', replacements: { text: hit.snippet } })}</span>}
                    </button>
                    <span className="hidden shrink-0 text-[12px] text-muted-foreground md:inline">
                      {hit.typeLabel ?? t(FILE_FAMILY_LABELS[hit.file.family])}
                      {hit.file.sizeBytes > 0 && !hit.file.hasNoSize ? ` · ${formatBytes(hit.file.sizeBytes)}` : ''}
                    </span>
                    <span className="hidden shrink-0 text-[12px] text-muted-foreground tabular-nums lg:inline">
                      <DateCell value={hit.file.updatedAt ?? hit.file.createdAt} />
                    </span>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Show in its folder', { context: 'file-search' })} title={t('Show in its folder', { context: 'file-search' })} onClick={() => onOpenHit(group, hit)}>
                      <FolderOpen />
                    </Button>
                    {hit.onDownload && (
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Download')} title={t('Download')} onClick={hit.onDownload}>
                        <Download />
                      </Button>
                    )}
                  </div>
                ))}
                {group.status === 'done' && group.hits.length === 0 && !group.note && (
                  <p className="px-3 py-2.5 text-[12.5px] text-muted-foreground">{t('No hits here.', { context: 'file-search' })}</p>
                )}
                {group.note && (
                  <div className={cn('flex flex-wrap items-center gap-2 px-3 py-2.5 text-[12.5px]', group.status === 'done' ? 'text-muted-foreground' : 'bg-warning/10 text-warning')}>
                    <AlertTriangle aria-hidden className="size-3.5 shrink-0" />
                    <span className="min-w-0 flex-1">{group.note}</span>
                    {action && (
                      <LinkComponent href={action.href} className="inline-flex h-7 items-center rounded-md border bg-background px-2.5 text-[12.5px] font-semibold text-foreground hover:bg-accent">
                        {action.label}
                      </LinkComponent>
                    )}
                  </div>
                )}
                {group.hasMore && (
                  <button
                    type="button"
                    onClick={group.onLoadMore}
                    disabled={group.isLoadingMore}
                    className="flex w-full items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-semibold text-primary-emphasis hover:bg-foreground/5 disabled:opacity-60"
                  >
                    {group.isLoadingMore && <Loader2 aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />}
                    {t('Load more hits', { context: 'file-search' })}
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
