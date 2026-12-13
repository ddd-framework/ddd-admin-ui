'use client';

import { ChevronDown, LayoutGrid, List, ListTree, Search, SlidersHorizontal, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, type Ref, useState } from 'react';

import { m } from '../i18n/store.ts';
import { useTranslate } from '../i18n/useTranslate.ts';
import { FilterCountBadge } from '../list/EntityListToolbar.tsx';
import { Button } from '../primitives/button.tsx';
import { Checkbox } from '../primitives/checkbox.tsx';
import { cn } from '../primitives/cn.ts';
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover.tsx';
import { SegmentedControl, type SegmentedControlOption } from '../primitives/segmented-control.tsx';
import { FILE_TYPE_FILTER_LABELS } from './fileAreaHead.ts';
import { FileTypeIcon } from './FileFamilyIcon.tsx';
import { FILE_TYPE_FILTERS, type FileTypeFilter } from './fileListPreferences.ts';

/** Where the toolbar's search looks: the open place (`here`) or every place (`everywhere`, the search over all areas). */
export type FileSearchScope = 'here' | 'everywhere';

/** The views of the switch (cards, the table, the compact list). */
export type FileListToolbarView = 'grid' | 'table' | 'compact';

export interface FileListToolbarSearch {
  value: string;
  onChange: (value: string) => void;
  /** `In “Templates” search …` (already translated). */
  placeholder: string;
  'aria-label': string;
  onClear: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** The field got the focus (the file search opens on it). */
  onFocus?: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

export interface FileListToolbarProps {
  /** The one search field; absent: none (the trash). */
  search?: FileListToolbarSearch;
  /** The switch Here / Everywhere inside the field (only with a search over every place). */
  scope?: { value: FileSearchScope; onChange: (scope: FileSearchScope) => void } | null;
  /**
   * The type menu ("Kind: All", several choices). `counts`: the number right of each choice (a choice with 0 is dimmed,
   * it stays choosable); `onOpenChange`: the menu opened or closed (a manager asks for the numbers only while it is open).
   */
  types?: {
    value: readonly FileTypeFilter[];
    onChange: (next: FileTypeFilter[]) => void;
    counts?: Partial<Record<FileTypeFilter, number>> | null;
    onOpenChange?: (open: boolean) => void;
  } | null;
  /** The body of the "Filter" popover (the fields); absent: no Filter button. */
  filters?: ReactNode;
  /** Set filters of the popover: the counter on the Filter button. */
  filterCount?: number;
  /** Empties the popover's filters ("Reset" in its head). */
  onResetFilters?: () => void;
  /** The column menu's button (table and compact list only; drawn by the host of the columns). */
  columns?: ReactNode;
  /** The view switch; absent: none. */
  view?: { value: FileListToolbarView; onChange: (view: FileListToolbarView) => void } | null;
  /** More controls before the view switch (a mobile "Folders" button, a note of the trash). */
  trailing?: ReactNode;
  className?: string;
  /** The filter popover opened or closed (a manager loads the uploaders only once it was opened). */
  onFiltersOpenChange?: (open: boolean) => void;
}

const TYPE_FAMILY: Readonly<Record<FileTypeFilter, Parameters<typeof FileTypeIcon>[0]['family']>> = {
  FOLDER: 'FOLDER',
  PDF: 'PDF',
  DOCUMENT: 'DOCUMENT',
  SPREADSHEET: 'SPREADSHEET',
  PRESENTATION: 'PRESENTATION',
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
  AUDIO: 'AUDIO',
  TEXT: 'TEXT',
  CODE: 'CODE',
  ARCHIVE: 'ARCHIVE',
  OTHER: 'OTHER',
};

const VIEW_OPTIONS: readonly SegmentedControlOption<FileListToolbarView>[] = [
  { value: 'grid', label: m('Cards', { context: 'file-view' }), context: 'file-view', icon: <LayoutGrid /> },
  { value: 'table', label: m('List', { context: 'file-view' }), context: 'file-view', icon: <List /> },
  { value: 'compact', label: m('Compact list'), icon: <ListTree /> },
];

const SCOPE_OPTIONS: readonly SegmentedControlOption<FileSearchScope>[] = [
  { value: 'here', label: m('Here', { context: 'file-search-scope' }), context: 'file-search-scope' },
  { value: 'everywhere', label: m('Everywhere', { context: 'file-search-scope' }), context: 'file-search-scope' },
];

/** The popover look of the toolbar's menus (board DS-16): 18 px corners, the third elevation, flat controls inside. */
const MENU_CLASS = 'rounded-[18px] p-1.5';

/** The type menu: a pill ("Kind: All" / ink "Kind: PDF, Word") that opens a checklist of the kinds. */
const FileTypeMenu = ({
  value,
  onChange,
  counts,
  onOpenChange,
}: {
  value: readonly FileTypeFilter[];
  onChange: (next: FileTypeFilter[]) => void;
  counts?: Partial<Record<FileTypeFilter, number>> | null;
  onOpenChange?: (open: boolean) => void;
}) => {
  const { t } = useTranslate();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const labelOf = (filter: FileTypeFilter) => t(FILE_TYPE_FILTER_LABELS[filter], { context: 'file-type-filter' });
  const chosen = value.map(labelOf).join(', ');
  const toggle = (filter: FileTypeFilter, checked: boolean) =>
    onChange(FILE_TYPE_FILTERS.filter(candidate => (candidate === filter ? checked : value.includes(candidate))));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant={value.length > 0 ? 'ink' : 'secondary'}
          rounded="full"
          className="max-w-72 shrink-0 font-semibold"
          aria-label={value.length > 0 ? t('Kind: %kinds%', { replacements: { kinds: chosen } }) : t('Kind: all', { context: 'file-type-filter' })}
        >
          <span className="truncate">{value.length > 0 ? t('Kind: %kinds%', { replacements: { kinds: chosen } }) : t('Kind: all', { context: 'file-type-filter' })}</span>
          <ChevronDown aria-hidden className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={cn(MENU_CLASS, 'w-[250px]')}>
        <p className="px-3 pt-2 pb-1.5 text-xs font-semibold text-muted-foreground">{t('Kind · several possible', { context: 'file-type-filter' })}</p>
        <div role="group" aria-label={t('Kind', { context: 'file-type-filter' })} className="flex flex-col">
          {FILE_TYPE_FILTERS.map(filter => {
            const checked = value.includes(filter);
            const count = counts?.[filter];
            // the number of entries the choice would list (DS-16); an empty kind is dimmed, it stays choosable
            const isEmpty = count === 0 && !checked;
            return (
              <label
                key={filter}
                data-empty={isEmpty ? '' : undefined}
                className={cn(
                  'flex h-[34px] cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[13.5px] font-medium whitespace-nowrap hover:bg-tint',
                  checked && 'bg-tint',
                  isEmpty && 'text-muted-foreground opacity-[.55]'
                )}
              >
                <Checkbox checked={checked} onCheckedChange={next => toggle(filter, next === true)} />
                <FileTypeIcon family={TYPE_FAMILY[filter]} size="xs" className="size-[18px]" />
                <span className="min-w-0 flex-1 truncate">{labelOf(filter)}</span>
                {typeof count === 'number' && <span className="shrink-0 ps-3 text-xs font-medium text-muted-foreground tabular-nums">{count}</span>}
              </label>
            );
          })}
        </div>
        <div className="mx-2 my-1.5 h-px bg-border" />
        <div className="flex items-center gap-2 px-1.5 pt-1 pb-0.5">
          <Button type="button" variant="ghost" size="sm" rounded="full" disabled={value.length === 0} onClick={() => onChange([])}>
            {t('Reset', { context: 'file-filters' })}
          </Button>
          <span className="flex-1" />
          <Button type="button" variant="ink" size="sm" rounded="full" onClick={() => setOpen(false)}>
            {t('Done', { context: 'file-filters' })}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/** The Filter pill with the yellow counter and its popover (the fields come from the manager). */
const FileFilterMenu = ({
  children,
  count,
  onReset,
  onOpenChange,
}: {
  children: ReactNode;
  count: number;
  onReset?: () => void;
  onOpenChange?: (open: boolean) => void;
}) => {
  const { t } = useTranslate();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          rounded="full"
          className="shrink-0 font-semibold"
          aria-label={count > 0 ? t('Filter (%count% active)', { replacements: { count } }) : t('Filter', { context: 'file-filters' })}
        >
          <SlidersHorizontal aria-hidden />
          {t('Filter', { context: 'file-filters' })}
          <FilterCountBadge count={count} className="h-5 min-w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-[340px] flex-col gap-3.5 rounded-[18px] p-4">
        <div className="flex items-center gap-2">
          <p className="flex-1 text-[15px] font-bold">{t('Filter', { context: 'file-filters' })}</p>
          {onReset && (
            <Button type="button" variant="ghost" size="sm" rounded="full" disabled={count === 0} onClick={onReset}>
              {t('Reset', { context: 'file-filters' })}
            </Button>
          )}
        </div>
        <div className="flex flex-col gap-3.5">{children}</div>
        <div className="flex justify-end">
          <Button type="button" variant="ink" size="sm" rounded="full" onClick={() => setOpen(false)}>
            {t('Done', { context: 'file-filters' })}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/**
 * The toolbar of a file list on the page ground (board DS-10 / DS-16): one search field "Search in “…” …" with the
 * switch Here / Everywhere inside, the type menu (several kinds), the Filter pill with its popover; right the column
 * button (table and compact list) and the view switch (glass track, the active view in ink).
 */
export const FileListToolbar = ({
  search,
  scope,
  types,
  filters,
  filterCount = 0,
  onResetFilters,
  onFiltersOpenChange,
  columns,
  view,
  trailing,
  className,
}: FileListToolbarProps) => {
  const { t } = useTranslate();
  return (
    <div data-slot="file-list-toolbar" className={cn('flex min-w-0 flex-wrap items-center gap-2', className)}>
      {search && (
        <label
          className={cn(
            'control-bar flex h-10 w-full min-w-0 items-center gap-2.5 rounded-full pl-4 text-sm focus-within:ring-2 focus-within:ring-ring sm:w-[330px]',
            scope ? 'pr-[5px]' : 'pr-3'
          )}
        >
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={search.inputRef}
            type="search"
            value={search.value}
            onChange={event => search.onChange(event.target.value)}
            onKeyDown={search.onKeyDown}
            onFocus={search.onFocus}
            placeholder={search.placeholder}
            aria-label={search['aria-label']}
            className="min-w-0 flex-1 bg-transparent font-normal outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {search.value !== '' && (
            <button
              type="button"
              aria-label={t('Clear the search', { context: 'file-search' })}
              onClick={search.onClear}
              className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <X className="size-3.5" />
            </button>
          )}
          {scope && (
            <span data-control-surface="flat" className="shrink-0">
              <SegmentedControl<FileSearchScope>
                aria-label={t('Where to search', { context: 'file-search' })}
                value={scope.value}
                onValueChange={scope.onChange}
                height={32}
                options={SCOPE_OPTIONS}
              />
            </span>
          )}
        </label>
      )}
      {types && <FileTypeMenu value={types.value} onChange={types.onChange} counts={types.counts} onOpenChange={types.onOpenChange} />}
      {filters && (
        <FileFilterMenu count={filterCount} onReset={onResetFilters} onOpenChange={onFiltersOpenChange}>
          {filters}
        </FileFilterMenu>
      )}
      <span className="hidden flex-1 sm:block" />
      {trailing}
      {columns && view && view.value !== 'grid' && columns}
      {view && (
        <SegmentedControl<FileListToolbarView>
          aria-label={t('View', { context: 'file-view' })}
          value={view.value}
          onValueChange={view.onChange}
          options={VIEW_OPTIONS}
          height={40}
          iconOnly
          className="hidden md:inline-flex"
        />
      )}
    </div>
  );
};

export interface FileFilterChipView {
  key: string;
  /** Already translated (`Kind: PDF, Word`). */
  label: string;
  onRemove: () => void;
}

export interface FileFilterChipsProps {
  chips: readonly FileFilterChipView[];
  onClearAll: () => void;
  /** Right of the chips (`2 of 11 entries`). */
  summary?: ReactNode;
  className?: string;
}

/** The active filters under the toolbar (DS-16): ink chips with ×, then "Reset all"; a summary right. */
export const FileFilterChips = ({ chips, onClearAll, summary, className }: FileFilterChipsProps) => {
  const { t } = useTranslate();
  if (chips.length === 0) return null;
  return (
    <div data-slot="file-filter-chips" className={cn('flex min-w-0 flex-wrap items-center gap-2', className)}>
      {chips.map(chip => (
        <span
          key={chip.key}
          className="inline-flex h-8 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-control-selected pr-1.5 pl-3 text-[13px] font-semibold whitespace-nowrap text-control-selected-foreground"
        >
          <span className="truncate">{chip.label}</span>
          <button
            type="button"
            onClick={chip.onRemove}
            aria-label={t('Remove the filter %name%', { replacements: { name: chip.label } })}
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-current/18 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X aria-hidden className="size-3 text-control-selected-foreground" />
          </button>
        </span>
      ))}
      <Button type="button" variant="ghost" size="sm" rounded="full" onClick={onClearAll}>
        {t('Reset all', { context: 'file-filters' })}
      </Button>
      {summary && <span className="ml-auto text-[12.5px] text-muted-foreground tabular-nums">{summary}</span>}
    </div>
  );
};
