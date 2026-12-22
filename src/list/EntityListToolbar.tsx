'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useState } from 'react';

import { Button } from '../primitives/index.ts';
import { useTranslate } from '../i18n/index.ts';
import { agentPressProps } from '../logic/pure/agentActions.ts';
import { cn } from '../primitives/cn.ts';
import { SearchField } from './SearchField.tsx';

export interface EntityListSearch {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  'aria-label'?: string;
  /**
   * Replaces the magnifier at the start of the field, at the same spot (`left-3`, the input keeps `pl-9`): a 16 px icon
   * or a small control such as a mode switch (at most 24 px, centred on the icon position).
   */
  leading?: ReactNode;
  /** Passed to the input: Enter / Escape behaviour of a search mode (e.g. run a search on Enter). */
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export interface EntityListToolbarProps {
  search?: EntityListSearch;
  /** Secondary filters, in a collapsible panel behind a "Filters" toggle (use `FilterPanel` + the `Filter*` fields). */
  filters?: ReactNode;
  /**
   * Set filters in the panel (`useUrlListState().activeFilterCount`): a count badge on the Filters toggle; with
   * `onClearFilters` the one "Clear filters" button appears while it is above 0. A link with filters opens the panel.
   */
  activeFilterCount?: number;
  /** Empties every filter (and the search, if the page wants that): the one Clear button of the toolbar. */
  onClearFilters?: () => void;
  /** Always-visible controls at the end of the row (scope pickers such as a world selector). Never filters. */
  trailing?: ReactNode;
  /** The Grid / Table switch (`EntityListViewToggle`), always last in the row. */
  viewToggle?: ReactNode;
  /** `EntityListBulkBar`, shown under the row while rows are selected (it renders nothing otherwise). */
  bulkBar?: ReactNode;
}

/** Below `sm`: the toolbar never grows past its container (a wide trailing control would push the page sideways). */
const TOOLBAR_PHONE_BOUND_CLASS = 'max-sm:min-w-0 max-sm:max-w-full';
/**
 * Below `sm`: the trailing controls wrap within the screen width, and each one may shrink to it (`min-w-0`,
 * `max-w-full` on the direct children); from `sm` on the row is as before.
 */
const TRAILING_PHONE_BOUND_CLASS = 'max-sm:min-w-0 max-sm:max-w-full max-sm:*:min-w-0 max-sm:*:max-w-full';

/** The toolbar's control voice: `--control-bar-height` (default 32 px), 13 px semibold. */
const CONTROL_TEXT = 'h-(--control-bar-height) shrink-0 text-[13px] font-semibold';

export interface FilterCountBadgeProps {
  /** Set filters; nothing renders at 0. */
  count: number;
  /**
   * @deprecated since 0.12 the counter keeps its colours (`--counter`) on every control; the prop is ignored and
   * removed in a later minor.
   */
  inverted?: boolean;
  className?: string;
}

/**
 * The count badge of the Filters toggle, for a host's own filter control (a sheet trigger, a menu): the one counter
 * (`--counter`, default the action fill), the same on an open (ink) toggle.
 */
export const FilterCountBadge = ({ count, className }: FilterCountBadgeProps) =>
  count > 0 ? (
    <span
      className={cn(
        'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-counter px-1.5 text-[11px] leading-none font-bold text-counter-foreground tabular-nums',
        className
      )}
    >
      {count}
    </span>
  ) : null;

export interface FilterToggleButtonProps {
  /** The panel (or the host's sheet) is open: the selected look (`--control-selected`, never the CTA) and `aria-expanded`. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Set filters: the badge and the accessible name say how many. */
  activeFilterCount?: number;
  /** `aria-controls` of the panel it opens. */
  'aria-controls'?: string;
  /** The accessible name, already translated (default "Toggle filters", with the count when filters are set). */
  'aria-label'?: string;
  className?: string;
  /** Classes of the count badge. */
  badgeClassName?: string;
  /** @deprecated since 0.12 the counter keeps its colours; ignored, removed in a later minor. */
  badgeInvertWhenOpen?: boolean;
  /** `data-*` attributes of the button. */
  [dataAttribute: `data-${string}`]: string | undefined;
}

/** The `data-*` entries of a props object (passed through to a block's button). */
const dataAttributesOf = (props: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(props).filter(([name]) => name.startsWith('data-')));

/** The toolbar's Filters toggle with its count, for a filter panel or sheet outside `EntityListToolbar`. */
export const FilterToggleButton = ({
  open,
  onOpenChange,
  activeFilterCount = 0,
  'aria-controls': ariaControls,
  'aria-label': ariaLabel,
  className,
  badgeClassName,
  badgeInvertWhenOpen: _badgeInvertWhenOpen,
  ...rest
}: FilterToggleButtonProps) => {
  const { t } = useTranslate();
  return (
    <Button
      {...agentPressProps('filter-toggle', 'view')}
      {...dataAttributesOf(rest)}
      size="sm"
      variant={open ? 'ink' : 'secondary'}
      onClick={() => onOpenChange(!open)}
      aria-label={
        ariaLabel ??
        (activeFilterCount > 0
          ? t('Toggle filters (%count% active)', { replacements: { count: activeFilterCount } })
          : t('Toggle filters'))
      }
      aria-expanded={open}
      aria-controls={ariaControls}
      rounded="full"
      className={cn(CONTROL_TEXT, className)}
    >
      <SlidersHorizontal />
      <span className="hidden sm:inline">{t('Filters')}</span>
      <FilterCountBadge count={activeFilterCount} className={badgeClassName} />
    </Button>
  );
};

export interface ClearFiltersButtonProps {
  /** Empties every filter. */
  onClear: () => void;
  /** Set filters: nothing renders at 0. Absent: always shown. */
  activeFilterCount?: number;
  className?: string;
  /** `data-*` attributes of the button. */
  [dataAttribute: `data-${string}`]: string | undefined;
}

/** The one "Clear filters" button of the toolbar, for a host's own filter row or sheet: a quiet ghost button. */
export const ClearFiltersButton = ({ onClear, activeFilterCount, className, ...rest }: ClearFiltersButtonProps) => {
  const { t } = useTranslate();
  if (activeFilterCount !== undefined && activeFilterCount <= 0) return null;
  return (
    <Button
      {...agentPressProps('clear-filters', 'view')}
      {...dataAttributesOf(rest)}
      size="sm"
      variant="ghost"
      rounded="full"
      onClick={onClear}
      className={cn(CONTROL_TEXT, className)}
    >
      <X />
      {t('Clear filters')}
    </Button>
  );
};

/**
 * The list card's fixed chrome: the `SearchField` pill with its clear button, the Filters toggle (with
 * the active-filter count) and its collapsible panel, the one Clear filters button, trailing scope controls, the view
 * switch at the end of the row, and the bulk bar below. Control voice: `--control-bar-height` (default 32 px), 13 px
 * semibold text.
 */
export const EntityListToolbar = ({
  search,
  filters,
  activeFilterCount = 0,
  onClearFilters,
  trailing,
  viewToggle,
  bulkBar,
}: EntityListToolbarProps) => {
  const { t } = useTranslate();
  const [filtersOpen, setFiltersOpen] = useState(() => activeFilterCount > 0);
  const showClear = onClearFilters !== undefined && activeFilterCount > 0;

  const filterToggle = filters && (
    <FilterToggleButton open={filtersOpen} onOpenChange={setFiltersOpen} activeFilterCount={activeFilterCount} />
  );

  const clearButton = showClear && <ClearFiltersButton onClear={onClearFilters} className="self-start sm:self-auto" />;

  return (
    <div className={TOOLBAR_PHONE_BOUND_CLASS}>
      <div className="flex w-full flex-col flex-wrap items-stretch gap-2 sm:flex-row sm:items-center">
        {(search || filterToggle) && (
          <div className="flex w-full items-center gap-2 sm:max-w-md sm:min-w-60 sm:flex-1">
            {search && (
              <SearchField
                size="sm"
                value={search.value}
                onChange={search.onChange}
                onKeyDown={search.onKeyDown}
                leading={search.leading}
                placeholder={search.placeholder ?? t('Search…')}
                aria-label={search['aria-label'] ?? t('Search')}
              />
            )}
            {filterToggle}
          </div>
        )}
        {clearButton}
        {(trailing || viewToggle) && (
          <div className={cn('flex flex-wrap items-center gap-2 sm:ml-auto', TRAILING_PHONE_BOUND_CLASS)}>
            {trailing}
            {viewToggle}
          </div>
        )}
      </div>

      {filters && (
        <div
          className={cn(
            'grid transition-all duration-200 ease-in-out',
            filtersOpen ? 'mt-3 grid-rows-[1fr]' : 'grid-rows-[0fr]'
          )}
        >
          {/* The clip (needed for the collapse) gets 12 px of room around the fields, pulled back by a negative margin,
              so the fields' glass shadow is never cut. */}
          <div className="-mx-3 overflow-hidden px-3" inert={!filtersOpen}>
            <div className="pt-1 pb-4">{filters}</div>
          </div>
        </div>
      )}

      {bulkBar && <div className="mt-3 empty:hidden">{bulkBar}</div>}
    </div>
  );
};
