'use client';

import {
  AlertTriangle,
  ArrowDownUp,
  Calendar,
  ChevronDown,
  Eye,
  FileText,
  Folder,
  FolderOpen,
  HardDrive,
  History,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutGrid,
  List,
  ListFilter,
  Loader2,
  RefreshCw,
  ScanText,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { type KeyboardEvent, type ReactNode, type Ref, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { m } from '../i18n/store.ts';
import { useTranslate } from '../i18n/useTranslate.ts';
import { DateCell } from '../list/cells.tsx';
import { FilterDateRange } from '../list/filters.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../primitives/dropdown-menu.tsx';
import { Sheet, SheetContent, SheetTitle } from '../primitives/sheet.tsx';
import { Skeleton } from '../primitives/skeleton.tsx';
import {
  addFileSearchOpened,
  addFileSearchRecent,
  CLEARED_FILE_SEARCH_FILTERS,
  FILE_SEARCH_ORIGINS,
  FILE_SEARCH_OWN_SOURCE,
  type FileSearchFilterGroup,
  type FileSearchOrigin,
  fileSearchOriginsOf,
  fileSearchSourcesPatchOf,
  fileSearchUnappliedFilterGroupsOf,
  hasFileSearchFilters,
  FILE_SEARCH_PERIODS,
  FILE_SEARCH_SORTS,
  type FileSearchHitView,
  type FileSearchKeyAction,
  type FileSearchLocation,
  type FileSearchOpenedEntry,
  type FileSearchPassageView,
  type FileSearchPeriod,
  type FileSearchPlace,
  type FileSearchPlaceResult,
  type FileSearchRecentEntry,
  type FileSearchRecognizedFilterView,
  type FileSearchRequest,
  type FileSearchSort,
  type FileSearchState,
  type FileSearchStorage,
  type FileSearchValues,
  fileSearchActiveSetKeyOf,
  fileSearchFamiliesOf,
  fileSearchHitKeyOf,
  fileSearchKeyActionOf,
  fileSearchLocationOf,
  fileSearchHitDataOf,
  fileSearchPassagesOf,
  fileSearchReasonOf,
  fileSearchResultOfSet,
  fileSearchSetsOf,
  isFileSearchDescriptionFoldable,
  isFileSearchDescriptionMatch,
  isFileSearchGridPreferred,
  isFileSearchPicture,
  isFileSearchQuestion,
  moveFileSearchActive,
  readFileSearchOpened,
  readFileSearchRecents,
  stableFileSearchOrderOf,
  widenFileSearchPlace,
  writeFileSearchList,
} from './fileSearchModel.ts';
import {
  FileSearchHitRow,
  type FileSearchHitLabels,
  FileSearchHitTile,
  FileSearchMarkedText,
  FileSearchPlacePath,
} from '../search-hit/FileSearchHit.tsx';
import { FileFamilyIcon } from './FileFamilyIcon.tsx';
import { FILE_SEARCH_PREVIEW_COLUMN_CLASS, FILE_SEARCH_PREVIEW_LINK_CLASS } from './fileSearchPreviewLayout.ts';
import { useQueuedImage } from './useQueuedImage.tsx';
import { DEFAULT_FILE_TILE_IMAGE_FIT, FILE_FAMILIES, FILE_FAMILY_LABELS, type FileAreaKey, type FileFamily, type FileTileImageFit, fileSizeLabelOf } from './fileView.ts';
import type { FileQueryState, FileUploadersView } from './fileManagerAdapter.ts';

/** What the "Uploaded by" choices of the search are asked for (the search's place, its area and folder, the chosen spaces). */
export interface FileSearchUploadersQuery {
  place: FileSearchPlace;
  /** The open area (folder and area places). */
  areaKey: FileAreaKey | null;
  /** The open folder (folder place); `null` = the area's root. */
  folderId: string | number | null;
  /** The space filter (all-areas place); `null` = every area the reader reads. */
  spaceKeys: readonly string[] | null;
}

/**
 * The further filters of the search (`FileSearchOptions.filters`), each off unless set: the host's search hook must
 * send what is chosen (`fileSearchSourcePlanOf`, `fileSearchFilterParametersOf`), else the screen would claim a filter
 * that was never applied.
 */
export interface FileSearchFilterOptions {
  /**
   * The source filter: "All sources" (the default), "Own drive" (our spaces) and each connected drive; several may be
   * chosen. `connectedDriveKeys` are the area keys of the connected drives among the manager's `areas`; the other
   * areas are ours.
   */
  sources?: { connectedDriveKeys: readonly FileAreaKey[] };
  /** The space filter: one, several or every one of our areas (`spaceIds`); offered with more than one of our areas. */
  spaces?: boolean;
  /** "Uploaded by: Me" (`createdByMe`). */
  uploadedByMe?: boolean;
  /** The choices of "Uploaded by" (`uploadedBy`, a principal key): asked only once the menu was opened or one is chosen. */
  useUploaders?: (query: FileSearchUploadersQuery | null) => FileQueryState<FileUploadersView>;
  /** The created range beside "Changed" (`createdFrom`, `createdTo`). */
  created?: boolean;
  /** The origin filter (`origin`): `true` = every `FILE_SEARCH_ORIGINS`, or the origins to offer. */
  origins?: boolean | readonly FileSearchOrigin[];
}

/** One choice of the source or space filter: an area's key and its name. */
export interface FileSearchSourceView {
  key: string;
  label: string;
}

/** The choices of the source and space filter: our areas (the reader reads them) and the connected drives. */
export interface FileSearchSourcesView {
  ownSpaces: readonly FileSearchSourceView[];
  connectedDrives: readonly FileSearchSourceView[];
}

/** The search of `FileManager` (`FileManagerProps.search`): one field over names, content and meaning. */
export interface FileSearchOptions {
  /**
   * The search: called on every render with the request (`null` while nothing is searched); its identity must stay
   * stable (module scope or `useMemo`). It answers the place of the list and, as it can, the counts of the others.
   */
  useFileSearch: (request: FileSearchRequest | null) => FileSearchState;
  /** Connected drives are a place of their own (`true`, or its label); absent: no such tab. */
  connectedDrives?: boolean | { label: string };
  /** The tab of every area (default "All areas"). */
  allAreasLabel?: string;
  /** A mark drawn in a place's tab instead of its icon (a provider's logo for the drives). */
  renderPlaceMark?: (place: FileSearchPlace) => ReactNode;
  /**
   * A question goes to the host's assistant with the best hits (a banner above the list, ⌘/Ctrl+Enter); absent: no
   * banner.
   */
  onAsk?: (question: string, hits: readonly FileSearchHitView[]) => void;
  /** The assistant's button (default "Ask %assistantName%" with `assistantName`, else "Ask the assistant"). */
  askLabel?: string;
  /** The assistant's name (`Mia`): the button reads "Ask Mia"; absent: "Ask the assistant". */
  assistantName?: string;
  /** An admin screen: a failed place offers its raw failure (`FileSearchPlaceResult.errorDetail`) behind "Details". */
  showErrorDetails?: boolean;
  /** Opens a file at a matched place (page, slide, sheet, line); absent: the file opens as with Open. */
  onOpenAt?: (hit: FileSearchHitView, location: FileSearchLocation) => void;
  /** The local storage keys' prefix of recent searches and recently opened files; `null` keeps none. */
  storageKey?: string | null;
  /** The source, space, uploaded-by, created and origin filters (each off unless set). */
  filters?: FileSearchFilterOptions;
}

/** A tab of the place bar: the place and its name (the open folder's, the area's). */
export interface FileSearchPlaceView {
  place: FileSearchPlace;
  label: string;
}

export interface FileSearchProps {
  options: FileSearchOptions;
  values: FileSearchValues;
  onChange: (patch: Partial<FileSearchValues>) => void;
  /** The request of `values` (`fileSearchRequestOf`); `null` shows the start panel. */
  request: FileSearchRequest | null;
  state: FileSearchState;
  places: readonly FileSearchPlaceView[];
  /** Open: the file in its folder with its preview; folder: its folder only. */
  onOpenHit: (hit: FileSearchHitView, intent: 'open' | 'folder') => void;
  /** Opens a recently opened file again (the start panel). */
  onOpenRecentFile?: (entry: FileSearchOpenedEntry) => void;
  /** A recognised filter taken back: its words search as text again. */
  onDeclineRecognizedFilter?: (filter: FileSearchRecognizedFilterView) => void;
  /**
   * Recognised filters already taken into the filters (their words left the field): shown as chips in the field; the
   * chip's ✕ gives the words back (`onDeclineRecognizedFilter`).
   */
  appliedRecognizedFilters?: readonly FileSearchRecognizedFilterView[];
  /** "Search for X instead" after a correction: the words as typed (`FileSearchRequest.literalQuery`). */
  onSearchLiteral?: () => void;
  /** Esc in an empty field: back to the folder. */
  onClose: () => void;
  /** The choices of the source and space filter (`FileManager` builds them from its areas and `filters.sources`). */
  sources?: FileSearchSourcesView;
  placeholder: string;
  autoFocus?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  /**
   * How the picture grid's tiles and the preview column draw a picture or a first page: `contain` (default) whole,
   * never cut; `cover` fills the box (a page keeps its top). The rows' 52 px squares always cover.
   */
  tileImageFit?: FileTileImageFit;
}

const PLACE_ICONS: Readonly<Record<FileSearchPlace, typeof Folder>> = { folder: Folder, area: Users, all: Layers, drives: HardDrive };
const PERIOD_LABELS: Readonly<Record<FileSearchPeriod, string>> = {
  today: m('Today', { context: 'file-search-period' }),
  week: m('Last 7 days', { context: 'file-search-period' }),
  month: m('Last 30 days', { context: 'file-search-period' }),
  year: m('This year', { context: 'file-search-period' }),
};
const SORT_LABELS: Readonly<Record<FileSearchSort, string>> = {
  best: m('Best first', { context: 'file-search-sort' }),
  changed: m('Last changed', { context: 'file-search-sort' }),
  name: m('Name A to Z', { context: 'file-search-sort' }),
  size: m('Largest first', { context: 'file-search-sort' }),
};
const ORIGIN_LABELS: Readonly<Record<FileSearchOrigin, string>> = {
  UPLOAD: m('Upload', { context: 'file-search-origin' }),
  AGENT: m('Agent', { context: 'file-search-origin' }),
  COPY: m('Copy', { context: 'file-search-origin' }),
  IMPORT: m('Import', { context: 'file-search-origin' }),
  MIGRATED: m('Migrated', { context: 'file-search-origin' }),
};
const FILTER_GROUP_LABELS: Readonly<Record<FileSearchFilterGroup, string>> = {
  uploadedBy: m('Uploaded by', { context: 'file-search-filter' }),
  createdByMe: m('Uploaded by me', { context: 'file-search-filter' }),
  created: m('Created', { context: 'file-search-filter' }),
  origin: m('Origin', { context: 'file-search-filter' }),
  type: m('Type', { context: 'file-search-filter' }),
  changed: m('Changed', { context: 'file-search-filter' }),
  size: m('Size', { context: 'file-search-filter' }),
  content: m('Content', { context: 'file-search-filter' }),
};
const NO_UPLOADERS: FileQueryState<FileUploadersView> = { data: undefined, isLoading: false, isError: false };
const useNoUploaders = (_query: FileSearchUploadersQuery | null): FileQueryState<FileUploadersView> => NO_UPLOADERS;
const DEFAULT_STORAGE_KEY = 'ddd-admin-ui.file-search';
const WIDE_QUERY = '(min-width: 1024px)';
const RECENT_AFTER_MS = 1200;

const storageOf = (): FileSearchStorage | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-tint px-1.5 font-sans text-[11px] font-semibold text-muted-foreground">{children}</kbd>
);

/** The hit blocks' words in the reader's language. */
const useHitLabels = (): FileSearchHitLabels => {
  const { t } = useTranslate();
  return useMemo(
    () => ({
      name: t('Name', { context: 'file-search-reason' }),
      content: t('Content', { context: 'file-search-reason' }),
      meaning: t('Meaning', { context: 'file-search-reason' }),
      description: t('In the description', { context: 'file-search-reason' }),
      translation: (term: string | null) =>
        term ? t('via translation: %term%', { context: 'file-search-reason', replacements: { term } }) : t('via translation', { context: 'file-search-reason' }),
      location: (location: FileSearchLocation) => {
        const replacements = { number: location.number };
        if (location.kind === 'slide') return t('Slide %number%', { context: 'file-search-location', replacements });
        if (location.kind === 'sheet') return t('Sheet %number%', { context: 'file-search-location', replacements });
        if (location.kind === 'line') return t('Line %number%', { context: 'file-search-location', replacements });
        return t('Page %number%', { context: 'file-search-location', replacements });
      },
    }),
    [t]
  );
};

const placeTrail = (hit: FileSearchHitView) => [hit.areaName, ...hit.folderNames];

/**
 * A hit's thumbnail through the manager's picture queue (`imageLoadConcurrency`, default 8 at once): asked only near the
 * viewport, a busy host's refusal (429 / 503) retried after 1, 2, 5 and 10 s; the family icon stands while it waits and
 * after the last try, never a broken picture.
 */
const QueuedHitPicture = ({ hit, fallback, fit }: { hit: FileSearchHitView; fallback: ReactNode; fit: FileTileImageFit }) => {
  const url = hit.file.thumbnailUrl ?? hit.file.tileUrl ?? null;
  const image = useQueuedImage(url);
  if (image.src) {
    return (
      <img
        key={image.attempt}
        src={image.src}
        alt=""
        decoding="async"
        className={cn('size-full', fit === 'cover' ? 'object-cover' : 'object-contain')}
        onLoad={image.onLoad}
        onError={image.onError}
      />
    );
  }
  return (
    <span ref={image.placeholderRef} data-thumbnail-url={url ?? undefined} data-phase={image.phase} className="flex size-full items-center justify-center">
      {fallback}
    </span>
  );
};

const PlaceCount = ({ result }: { result: FileSearchPlaceResult | undefined }) => {
  const { t } = useTranslate();
  // a place the host did not ask shows nothing: only an asked place spins
  if (!result) return null;
  if (result.status === 'searching') {
    return (
      <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center" title={t('searching …', { context: 'file-search' })}>
        <Loader2 aria-hidden className="size-3 animate-spin motion-reduce:animate-none" />
      </span>
    );
  }
  if (result.status === 'error' || result.status === 'unavailable') {
    return (
      <span
        className="inline-flex h-[18px] min-w-[18px] items-center justify-center text-warning"
        title={result.status === 'unavailable' ? (result.note ?? undefined) : t('Could not be searched', { context: 'file-search' })}
      >
        <AlertTriangle aria-hidden className="size-3.5" />
      </span>
    );
  }
  if (typeof result.count !== 'number') return null;
  return (
    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-tint-strong px-1.5 text-[11.5px] font-bold tabular-nums group-aria-selected:bg-counter group-aria-selected:text-counter-foreground">
      {result.count}
      {result.countIsAtLeast ? '+' : ''}
    </span>
  );
};

/**
 * The drive file search (boards SU-A1 … SU-R1): one wide field over names, content and meaning; the place as tabs with
 * their counts under it (Tab widens one step); filters as buttons with counts; one list, best first, with the reason,
 * the place and the marked words at each hit, weak hits folded below the cut; pictures switch the list to a grid; the
 * preview on the right (a sheet on a phone). The start panel while the field is empty: recent searches, quick filters,
 * keys, recently opened. Keys: ↑ ↓ (← → in the grid), Enter preview, ⌘/Ctrl+Enter folder, Esc clear / close.
 */
export const FileSearch = ({
  options,
  values,
  onChange,
  request,
  state,
  places,
  onOpenHit,
  onOpenRecentFile,
  onDeclineRecognizedFilter,
  appliedRecognizedFilters = [],
  onSearchLiteral,
  onClose,
  sources,
  placeholder,
  autoFocus,
  inputRef,
  tileImageFit = DEFAULT_FILE_TILE_IMAGE_FIT,
}: FileSearchProps) => {
  const { t } = useTranslate();
  const hitLabels = useHitLabels();
  const locationLabel = (location: FileSearchLocation | null) => (location ? hitLabels.location(location) : null);
  const baseId = useId();
  const listId = `${baseId}-hits`;
  const fieldRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const storageKey = options.storageKey === undefined ? DEFAULT_STORAGE_KEY : options.storageKey;
  const recentKey = storageKey ? `${storageKey}.recent` : null;
  const openedKey = storageKey ? `${storageKey}.opened` : null;

  // ─── Kept in the browser ───────────────────────────────────────────────────────────────────────────────────────
  const [recents, setRecents] = useState<FileSearchRecentEntry[]>([]);
  const [opened, setOpened] = useState<FileSearchOpenedEntry[]>([]);
  useEffect(() => {
    if (recentKey) setRecents(readFileSearchRecents(storageOf(), recentKey));
    if (openedKey) setOpened(readFileSearchOpened(storageOf(), openedKey));
  }, [recentKey, openedKey]);

  // ─── The place, its answer, the order ──────────────────────────────────────────────────────────────────────────
  const place = request?.place ?? (places[0]?.place as FileSearchPlace | undefined) ?? 'area';
  const placeLabel = places.find(entry => entry.place === place)?.label ?? '';
  const placeResult: FileSearchPlaceResult | undefined = request ? state.places[place] : undefined;
  // a place answered in independent sets (each connected drive): one set is drawn, the list and the keys stay inside it
  const resultSets = fileSearchSetsOf(placeResult);
  const [chosenSetKey, setChosenSetKey] = useState<string | null>(null);
  const activeSetKey = fileSearchActiveSetKeyOf(resultSets, chosenSetKey);
  const result: FileSearchPlaceResult | undefined = fileSearchResultOfSet(placeResult, activeSetKey);
  // the start panel while nothing is asked; words typed but not yet sent (the debounce) already count as searching
  const showStart =
    request === null &&
    values.q.trim() === '' &&
    values.families === '' &&
    values.period === '' &&
    (values.uploadedBy ?? '') === '' &&
    (values.mine ?? '') === '' &&
    (values.created ?? '') === '' &&
    (values.origins ?? '') === '';
  const status = request ? (result?.status ?? 'searching') : 'searching';
  const requestKey = request
    ? JSON.stringify([
        request.q,
        request.place,
        request.families,
        request.changedFrom,
        request.changedTo,
        request.sort,
        request.declinedRecognizedFilters,
        request.sources ?? null,
        request.uploadedBy ?? null,
        request.createdByMe ?? null,
        request.createdFrom ?? null,
        request.createdTo ?? null,
        request.origins ?? null,
      ])
    : '';
  const orderRef = useRef<{ key: string; order: string[] }>({ key: '', order: [] });
  const orderKey = activeSetKey === null ? requestKey : `${requestKey}|${activeSetKey}`;
  const hits = useMemo(() => {
    const answered = result?.hits ?? [];
    const shown = orderRef.current.key === orderKey ? orderRef.current.order : [];
    const ordered = stableFileSearchOrderOf(shown, answered);
    orderRef.current = { key: orderKey, order: ordered.map(fileSearchHitKeyOf) };
    return ordered;
  }, [result?.hits, orderKey]);
  const aboveHits = useMemo(() => hits.filter(hit => !hit.isBelowCut), [hits]);
  const belowHits = useMemo(() => (values.weaker === '1' ? hits.filter(hit => hit.isBelowCut) : []), [hits, values.weaker]);
  const listed = useMemo(() => [...aboveHits, ...belowHits], [aboveHits, belowHits]);
  const [viewChoice, setViewChoice] = useState<'list' | 'grid' | null>(null);
  /** The hit (its key) whose long description match the reader unfolded in the preview ("More"); one at a time. */
  const [unfoldedDescriptionKey, setUnfoldedDescriptionKey] = useState<string | null>(null);
  const isGrid = (viewChoice ?? (isFileSearchGridPreferred(aboveHits) ? 'grid' : 'list')) === 'grid';
  const [activeIndex, setActiveIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  // a new request starts at its first hit, in the view the hits ask for
  // biome-ignore lint/correctness/useExhaustiveDependencies: the request's key is the trigger
  useEffect(() => {
    setActiveIndex(0);
    setViewChoice(null);
    setChosenSetKey(null);
  }, [requestKey]);
  // another set: its first hit, the arrows move inside that set only
  // biome-ignore lint/correctness/useExhaustiveDependencies: the set's key is the trigger
  useEffect(() => {
    setActiveIndex(0);
  }, [activeSetKey]);
  const active = activeIndex >= 0 ? (listed[Math.min(activeIndex, listed.length - 1)] ?? null) : null;
  const activeId = active ? `${listId}-${Math.min(activeIndex, listed.length - 1)}` : undefined;
  const widerPlace = widenFileSearchPlace(place, places.map(entry => entry.place));
  const families = fileSearchFamiliesOf(values.families);
  const hasFilters = hasFileSearchFilters(values);
  // an answer without words (filters only) lists the files newest first: no reason marks, the heading says so
  const isNewestFirst = request !== null && (result?.orderedBy === 'MODIFIED' || request.q === '');
  const isQuestion = options.onAsk !== undefined && request !== null && isFileSearchQuestion(request.q);

  // a finished search is kept as a recent one (after a moment, so typing does not fill the list)
  useEffect(() => {
    if (!recentKey || !request || request.q === '' || status !== 'done') return;
    const timer = setTimeout(() => {
      setRecents(previous => {
        const next = addFileSearchRecent(previous, { q: request.q, place: request.place, count: typeof result?.count === 'number' ? result.count : aboveHits.length });
        writeFileSearchList(storageOf(), recentKey, next);
        return next;
      });
    }, RECENT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [recentKey, request, status, result?.count, aboveHits.length]);

  // ─── Actions ───────────────────────────────────────────────────────────────────────────────────────────────────
  const rememberOpened = useCallback(
    (hit: FileSearchHitView) => {
      if (!openedKey) return;
      setOpened(previous => {
        const next = addFileSearchOpened(previous, {
          areaKey: hit.areaKey,
          fileId: hit.file.id,
          name: hit.file.name,
          family: hit.file.family,
          extension: hit.file.extension,
          folderParam: hit.folderParam,
        });
        writeFileSearchList(storageOf(), openedKey, next);
        return next;
      });
    },
    [openedKey]
  );
  const openHit = useCallback(
    (hit: FileSearchHitView, intent: 'open' | 'folder') => {
      rememberOpened(hit);
      setSheetOpen(false);
      onOpenHit(hit, intent);
    },
    [onOpenHit, rememberOpened]
  );
  const openAt = useCallback(
    (hit: FileSearchHitView, passage: FileSearchPassageView) => {
      const location = fileSearchLocationOf(passage);
      if (location && options.onOpenAt) {
        rememberOpened(hit);
        setSheetOpen(false);
        options.onOpenAt(hit, location);
      } else openHit(hit, 'open');
    },
    [options, openHit, rememberOpened]
  );
  const isWide = () => typeof window === 'undefined' || typeof window.matchMedia !== 'function' || window.matchMedia(WIDE_QUERY).matches;
  /** Enter: the preview (wide: the file opens with its preview; narrow: the preview sheet). */
  const preview = (hit: FileSearchHitView) => {
    if (isWide()) openHit(hit, 'open');
    else setSheetOpen(true);
  };
  const askLabel =
    options.askLabel ??
    (options.assistantName?.trim()
      ? t('Ask %name%', { context: 'file-search-assistant', replacements: { name: options.assistantName.trim() } })
      : t('Ask the assistant', { context: 'file-search' }));
  const ask = () => {
    if (options.onAsk && request) options.onAsk(request.q, aboveHits.slice(0, 3));
  };
  const columnsOfGrid = () => {
    const optionsInList = listRef.current?.querySelectorAll<HTMLElement>('[role="option"]');
    if (!optionsInList || optionsInList.length === 0) return 1;
    const top = optionsInList[0]!.offsetTop;
    let columns = 0;
    for (const option of optionsInList) {
      if (option.offsetTop !== top) break;
      columns++;
    }
    return Math.max(1, columns);
  };
  const showActive = (index: number) => {
    setActiveIndex(index);
    if (index >= 0) listRef.current?.querySelector(`#${CSS.escape(`${listId}-${index}`)}`)?.scrollIntoView?.({ block: 'nearest' });
  };
  const runKey = (event: KeyboardEvent<HTMLElement>, inField: boolean) => {
    const action: FileSearchKeyAction | null = fileSearchKeyActionOf(event, { inField, isGrid, canWiden: values.q.trim() !== '' && widerPlace !== null });
    if (action === null) return;
    if (action === 'clear') {
      event.preventDefault();
      if (values.q !== '') onChange({ q: '' });
      else onClose();
      return;
    }
    if (action === 'widen') {
      if (!widerPlace) return;
      event.preventDefault();
      onChange({ place: widerPlace });
      return;
    }
    if (action === 'open') {
      if (!active) return;
      event.preventDefault();
      preview(active);
      return;
    }
    if (action === 'folder') {
      event.preventDefault();
      if (active) openHit(active, 'folder');
      else if (isQuestion) ask();
      return;
    }
    if (listed.length === 0) return;
    event.preventDefault();
    showActive(moveFileSearchActive(activeIndex, action, listed.length, isGrid ? columnsOfGrid() : 1));
  };
  const setFieldRef = (element: HTMLInputElement | null) => {
    fieldRef.current = element;
    if (typeof inputRef === 'function') inputRef(element);
    else if (inputRef && typeof inputRef === 'object') (inputRef as { current: HTMLInputElement | null }).current = element;
  };
  // opened from the folder's field: focus with the caret at the end
  // biome-ignore lint/correctness/useExhaustiveDependencies: once on mount
  useEffect(() => {
    if (!autoFocus || !fieldRef.current) return;
    const field = fieldRef.current;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }, []);
  const toggleFamily = (family: FileFamily) => {
    const next = families.includes(family) ? families.filter(entry => entry !== family) : [...families, family];
    onChange({ families: next.join(',') });
  };
  const choosePeriod = (period: string) => onChange(period === 'custom' ? { period } : { period: values.period === period ? '' : period, from: '', to: '' });
  const chooseCreated = (period: string) =>
    onChange(period === 'custom' ? { created: period } : { created: values.created === period ? '' : period, createdFrom: '', createdTo: '' });

  // ─── Source, space, uploaded by, origin ────────────────────────────────────────────────────────────────────────
  const filterOptions = options.filters ?? {};
  const ownSpaces = sources?.ownSpaces ?? [];
  const connectedDrives = sources?.connectedDrives ?? [];
  const sourcesInput = useMemo(
    () => ({ ownSpaceKeys: ownSpaces.map(space => space.key), connectedDriveKeys: connectedDrives.map(drive => drive.key) }),
    [ownSpaces, connectedDrives]
  );
  const chosenSources = (values.sources ?? '').split(',').filter(part => part === FILE_SEARCH_OWN_SOURCE || sourcesInput.connectedDriveKeys.includes(part));
  const chosenSpaces = (values.spaces ?? '').split(',').filter(part => sourcesInput.ownSpaceKeys.includes(part));
  const offersSources = filterOptions.sources !== undefined && connectedDrives.length > 0 && ownSpaces.length > 0;
  const searchesOwn = chosenSources.length === 0 || chosenSources.includes(FILE_SEARCH_OWN_SOURCE);
  const offersSpaces = filterOptions.spaces === true && ownSpaces.length > 1 && searchesOwn;
  const changeSources = (patch: { sources?: string; spaces?: string }) => onChange(fileSearchSourcesPatchOf(patch, values, sourcesInput));
  const toggleSource = (source: string) => {
    const next = chosenSources.includes(source) ? chosenSources.filter(entry => entry !== source) : [...chosenSources, source];
    // a choice without our spaces drops the space filter (it narrows our spaces only)
    changeSources({ sources: next.join(','), ...(next.length > 0 && !next.includes(FILE_SEARCH_OWN_SOURCE) ? { spaces: '' } : {}) });
  };
  const toggleSpace = (spaceKey: string) => {
    const next = chosenSpaces.includes(spaceKey) ? chosenSpaces.filter(entry => entry !== spaceKey) : [...chosenSpaces, spaceKey];
    changeSources({ spaces: next.join(',') });
  };
  const offeredOrigins: readonly FileSearchOrigin[] =
    filterOptions.origins === true ? FILE_SEARCH_ORIGINS : Array.isArray(filterOptions.origins) ? (filterOptions.origins as readonly FileSearchOrigin[]) : [];
  const chosenOrigins = fileSearchOriginsOf(values.origins ?? '');
  const toggleOrigin = (origin: FileSearchOrigin) => {
    const next = chosenOrigins.includes(origin) ? chosenOrigins.filter(entry => entry !== origin) : [...chosenOrigins, origin];
    onChange({ origins: next.join(',') });
  };
  const offersUploaders = filterOptions.useUploaders !== undefined;
  const offersUploadedBy = offersUploaders || filterOptions.uploadedByMe === true;
  const [uploadersWanted, setUploadersWanted] = useState(false);
  const useUploaders = filterOptions.useUploaders ?? useNoUploaders;
  const uploaders = useUploaders(
    offersUploaders && (uploadersWanted || (values.uploadedBy ?? '') !== '')
      ? { place, areaKey: request?.areaKey ?? null, folderId: request?.folderId ?? null, spaceKeys: place === 'all' ? (request?.sources?.spaceKeys ?? null) : null }
      : null
  );

  // ─── The field ─────────────────────────────────────────────────────────────────────────────────────────────────
  const appliedKeys = new Set(appliedRecognizedFilters.map(filter => `${filter.filterName}:${filter.value}`));
  const recognized = [
    ...appliedRecognizedFilters,
    ...(result?.recognizedFilters ?? []).filter(filter => (filter.queryText !== '' || filter.label) && !appliedKeys.has(`${filter.filterName}:${filter.value}`)),
  ];
  const field = (
    <div
      data-slot="file-search-field"
      className="flex h-12 min-w-0 shrink-0 items-center gap-2.5 rounded-full control-field-focus pr-2 pl-4 text-[16px] shadow-sm sm:h-14 sm:gap-3 sm:pl-5 sm:text-[17px]"
    >
      <Search aria-hidden className="size-5 shrink-0 text-brand-ink" />
      {recognized.map(filter => (
        <span key={`${filter.filterName}:${filter.value}`} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-brand pr-1 pl-3 text-[13px] font-semibold text-surface-brand-foreground">
          {filter.label ?? filter.queryText}
          {onDeclineRecognizedFilter && (
            <button
              type="button"
              onClick={() => onDeclineRecognizedFilter(filter)}
              aria-label={t('Search “%words%” as words', { context: 'file-search', replacements: { words: filter.queryText } })}
              className="inline-flex size-5 items-center justify-center rounded-full bg-tint focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <X aria-hidden className="size-3" />
            </button>
          )}
        </span>
      ))}
      <input
        ref={setFieldRef}
        type="search"
        role="combobox"
        aria-expanded={!showStart && listed.length > 0}
        aria-controls={showStart ? undefined : listId}
        aria-activedescendant={showStart ? undefined : activeId}
        aria-autocomplete="list"
        aria-describedby={`${baseId}-keys`}
        value={values.q}
        onChange={event => onChange({ q: event.target.value })}
        onKeyDown={event => runKey(event, true)}
        placeholder={placeholder}
        aria-label={t('Search files: name, content or meaning', { context: 'file-search' })}
        className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {values.q !== '' && (
        <button
          type="button"
          onClick={() => {
            onChange({ q: '' });
            fieldRef.current?.focus();
          }}
          aria-label={t('Clear the search', { context: 'file-search' })}
          className="shrink-0 rounded-full p-1.5 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
      <span className="hidden sm:inline-flex">
        <Kbd>Esc</Kbd>
      </span>
      <span id={`${baseId}-keys`} className="sr-only">
        {t('Arrow keys choose a hit, Enter opens its preview, Command or Control with Enter shows its folder, Tab searches one place wider, Escape clears.', {
          context: 'file-search',
        })}
      </span>
    </div>
  );

  // ─── The place tabs ────────────────────────────────────────────────────────────────────────────────────────────
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const placeTabs = !showStart && places.length > 1 && (
    <div role="tablist" aria-label={t('Where to search', { context: 'file-search' })} data-slot="file-search-places"
      // narrow: the tabs scroll sideways and fade out at the right edge (the padding keeps the last tab readable)
      className="flex min-w-0 shrink-0 gap-1 overflow-x-auto max-sm:pr-6 max-sm:[mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)]"
    >
      {places.map((entry, index) => {
        const Icon = PLACE_ICONS[entry.place];
        const selected = entry.place === place;
        const placeResult = state.places[entry.place];
        return (
          <button
            key={entry.place}
            ref={element => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${baseId}-place-${entry.place}`}
            aria-selected={selected}
            aria-controls={listId}
            tabIndex={selected ? 0 : -1}
            data-place={entry.place}
            onClick={() => onChange({ place: entry.place })}
            onKeyDown={event => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
              event.preventDefault();
              const next = (index + (event.key === 'ArrowRight' ? 1 : places.length - 1)) % places.length;
              tabRefs.current[next]?.focus();
              onChange({ place: places[next]!.place });
            }}
            className={cn(
              'group inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              selected ? 'bg-segment-active text-segment-active-foreground' : 'text-foreground hover:bg-foreground/5',
              placeResult?.status === 'done' && placeResult.count === 0 && !selected && 'opacity-60'
            )}
          >
            {options.renderPlaceMark?.(entry.place) ?? <Icon aria-hidden className="size-3.5 shrink-0" />}
            <span className="max-w-48 truncate">{entry.label}</span>
            <PlaceCount result={placeResult} />
          </button>
        );
      })}
    </div>
  );

  // ─── The sets of a place (each connected drive its own) ─────────────────────────────────────────────────────────
  const setTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const setTabs = !showStart && resultSets !== null && (
    <div role="tablist" aria-label={t('Result sets of this place', { context: 'file-search' })} data-slot="file-search-sets"
      className="flex min-w-0 shrink-0 gap-1 overflow-x-auto max-sm:pr-6"
    >
      {resultSets.map((set, index) => {
        const selected = set.key === activeSetKey;
        return (
          <button
            key={set.key}
            ref={element => {
              setTabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${baseId}-set-${index}`}
            aria-selected={selected}
            aria-controls={listId}
            tabIndex={selected ? 0 : -1}
            data-set-key={set.key}
            onClick={() => setChosenSetKey(set.key)}
            onKeyDown={event => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
              event.preventDefault();
              const next = (index + (event.key === 'ArrowRight' ? 1 : resultSets.length - 1)) % resultSets.length;
              setTabRefs.current[next]?.focus();
              setChosenSetKey(resultSets[next]!.key);
            }}
            className={cn(
              'group inline-flex h-8 shrink-0 items-center gap-2 rounded-full border px-3 text-[12.5px] font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              selected ? 'border-transparent bg-segment-active text-segment-active-foreground' : 'text-foreground hover:bg-foreground/5',
              set.status === 'done' && set.count === 0 && !selected && 'opacity-60'
            )}
          >
            <span className="max-w-48 truncate">{set.label}</span>
            <PlaceCount result={{ status: set.status, hits: set.hits, count: set.count ?? null, countIsAtLeast: set.countIsAtLeast ?? null, note: set.note ?? null }} />
          </button>
        );
      })}
    </div>
  );

  // ─── Filters, order, view, summary ─────────────────────────────────────────────────────────────────────────────
  const familyCounts = result?.familyCounts ?? null;
  const periodCounts = result?.periodCounts ?? null;
  const filterButtonClass = (on: boolean) => cn('rounded-full', on && 'bg-segment-active text-segment-active-foreground hover:bg-segment-active/85');
  const familyLabel = families.length === 1 ? t(FILE_FAMILY_LABELS[families[0]!]) : families.length > 1 ? t('%count% types', { context: 'file-search', replacements: { count: families.length } }) : null;
  const periodLabel =
    values.period === 'custom' ? t('Chosen period', { context: 'file-search-period' }) : values.period in PERIOD_LABELS ? t(PERIOD_LABELS[values.period as FileSearchPeriod], { context: 'file-search-period' }) : null;
  const sortValue: FileSearchSort = (FILE_SEARCH_SORTS as readonly string[]).includes(values.sort) ? (values.sort as FileSearchSort) : 'best';
  const hitCount = typeof result?.count === 'number' ? result.count : aboveHits.length;
  const seconds = typeof result?.durationMs === 'number' ? (result.durationMs / 1000).toFixed(1) : null;
  const createdLabel =
    values.created === 'custom'
      ? t('Chosen period', { context: 'file-search-period' })
      : (values.created ?? '') in PERIOD_LABELS
        ? t(PERIOD_LABELS[values.created as FileSearchPeriod], { context: 'file-search-period' })
        : null;
  const sourceLabelOf = (source: string) =>
    source === FILE_SEARCH_OWN_SOURCE ? t('Own drive', { context: 'file-search-source' }) : (connectedDrives.find(drive => drive.key === source)?.label ?? source);
  const sourceButtonLabel =
    chosenSources.length === 0
      ? t('All sources', { context: 'file-search-source' })
      : chosenSources.length === 1
        ? sourceLabelOf(chosenSources[0]!)
        : t('%count% sources', { context: 'file-search-source', replacements: { count: chosenSources.length } });
  const spaceButtonLabel =
    chosenSpaces.length === 0
      ? t('All spaces', { context: 'file-search-space' })
      : chosenSpaces.length === 1
        ? (ownSpaces.find(space => space.key === chosenSpaces[0])?.label ?? chosenSpaces[0]!)
        : t('%count% spaces', { context: 'file-search-space', replacements: { count: chosenSpaces.length } });
  const uploaderChoices = uploaders.data?.uploaders ?? [];
  const uploadedByLabel =
    values.mine === '1'
      ? t('Me', { context: 'file-uploader-filter' })
      : (values.uploadedBy ?? '') !== ''
        ? (uploaderChoices.find(uploader => uploader.key === values.uploadedBy)?.name ?? values.uploadedBy!)
        : null;
  const originLabel =
    chosenOrigins.length === 1
      ? t(ORIGIN_LABELS[chosenOrigins[0]!], { context: 'file-search-origin' })
      : chosenOrigins.length > 1
        ? t('%count% origins', { context: 'file-search-origin', replacements: { count: chosenOrigins.length } })
        : null;
  const filterRow = !showStart && (
    <div data-slot="file-search-filters" className="flex min-w-0 shrink-0 flex-wrap items-center gap-2">
      {offersSources && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className={filterButtonClass(chosenSources.length > 0)} data-slot="file-search-source-filter">
              <HardDrive aria-hidden />
              {`${t('Source', { context: 'file-search-source' })}: ${sourceButtonLabel}`}
              <ChevronDown aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuCheckboxItem checked={chosenSources.length === 0} onSelect={event => event.preventDefault()} onCheckedChange={() => changeSources({ sources: '' })}>
              {t('All sources', { context: 'file-search-source' })}
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={chosenSources.includes(FILE_SEARCH_OWN_SOURCE)}
              onSelect={event => event.preventDefault()}
              onCheckedChange={() => toggleSource(FILE_SEARCH_OWN_SOURCE)}
            >
              {t('Own drive', { context: 'file-search-source' })}
            </DropdownMenuCheckboxItem>
            <DropdownMenuLabel>{t('Connected drives', { context: 'file-search' })}</DropdownMenuLabel>
            {connectedDrives.map(drive => (
              <DropdownMenuCheckboxItem key={drive.key} checked={chosenSources.includes(drive.key)} onSelect={event => event.preventDefault()} onCheckedChange={() => toggleSource(drive.key)}>
                <span className="min-w-0 flex-1 truncate">{drive.label}</span>
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {offersSpaces && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className={filterButtonClass(chosenSpaces.length > 0)} data-slot="file-search-space-filter">
              <Layers aria-hidden />
              {`${t('Spaces', { context: 'file-search-space' })}: ${spaceButtonLabel}`}
              <ChevronDown aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-80 w-64 overflow-y-auto">
            <DropdownMenuCheckboxItem checked={chosenSpaces.length === 0} onSelect={event => event.preventDefault()} onCheckedChange={() => changeSources({ spaces: '' })}>
              {t('All spaces', { context: 'file-search-space' })}
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {ownSpaces.map(space => (
              <DropdownMenuCheckboxItem key={space.key} checked={chosenSpaces.includes(space.key)} onSelect={event => event.preventDefault()} onCheckedChange={() => toggleSpace(space.key)}>
                <span className="min-w-0 flex-1 truncate">{space.label}</span>
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="secondary" size="sm" className={filterButtonClass(families.length > 0)}>
            <FileText aria-hidden />
            {familyLabel ? `${t('Type', { context: 'file-type' })}: ${familyLabel}` : t('Type', { context: 'file-type' })}
            <ChevronDown aria-hidden className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>{familyCounts ? t('Type · hits', { context: 'file-search' }) : t('Type', { context: 'file-type' })}</DropdownMenuLabel>
          {FILE_FAMILIES.filter(family => family !== 'OTHER').map(family => {
            const count = familyCounts ? (familyCounts[family] ?? 0) : null;
            return (
              <DropdownMenuCheckboxItem
                key={family}
                checked={families.includes(family)}
                disabled={count === 0 && !families.includes(family)}
                onSelect={event => event.preventDefault()}
                onCheckedChange={() => toggleFamily(family)}
              >
                <span className="flex-1">{t(FILE_FAMILY_LABELS[family])}</span>
                {count !== null && <span className="text-[12px] text-muted-foreground tabular-nums">{count}</span>}
              </DropdownMenuCheckboxItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="secondary" size="sm" className={filterButtonClass(values.period !== '')}>
            <Calendar aria-hidden />
            {periodLabel ? `${t('Changed', { context: 'file-date' })}: ${periodLabel}` : t('Changed', { context: 'file-date' })}
            <ChevronDown aria-hidden className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-60">
          {FILE_SEARCH_PERIODS.map(period => {
            const count = periodCounts ? (periodCounts[period] ?? 0) : null;
            return (
              <DropdownMenuCheckboxItem key={period} checked={values.period === period} disabled={count === 0 && values.period !== period} onCheckedChange={() => choosePeriod(period)}>
                <span className="flex-1">{t(PERIOD_LABELS[period], { context: 'file-search-period' })}</span>
                {count !== null && <span className="text-[12px] text-muted-foreground tabular-nums">{count}</span>}
              </DropdownMenuCheckboxItem>
            );
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => choosePeriod('custom')}>
            <ListFilter aria-hidden />
            {t('Choose period …', { context: 'file-search-period' })}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {filterOptions.created === true && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className={filterButtonClass((values.created ?? '') !== '')} data-slot="file-search-created-filter">
              <Calendar aria-hidden />
              {createdLabel ? `${t('Created', { context: 'file-date' })}: ${createdLabel}` : t('Created', { context: 'file-date' })}
              <ChevronDown aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            {FILE_SEARCH_PERIODS.map(period => (
              <DropdownMenuCheckboxItem key={period} checked={values.created === period} onCheckedChange={() => chooseCreated(period)}>
                {t(PERIOD_LABELS[period], { context: 'file-search-period' })}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => chooseCreated('custom')}>
              <ListFilter aria-hidden />
              {t('Choose period …', { context: 'file-search-period' })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {offersUploadedBy && (
        <DropdownMenu onOpenChange={open => open && setUploadersWanted(true)}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className={filterButtonClass(uploadedByLabel !== null)} data-slot="file-search-uploader-filter">
              <Users aria-hidden />
              {uploadedByLabel ? `${t('Uploaded by')}: ${uploadedByLabel}` : t('Uploaded by')}
              <ChevronDown aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-80 w-64 overflow-y-auto">
            <DropdownMenuCheckboxItem checked={uploadedByLabel === null} onCheckedChange={() => onChange({ uploadedBy: '', mine: '' })}>
              {t('Anyone')}
            </DropdownMenuCheckboxItem>
            {filterOptions.uploadedByMe === true && (
              <DropdownMenuCheckboxItem checked={values.mine === '1'} onCheckedChange={() => onChange({ mine: values.mine === '1' ? '' : '1', uploadedBy: '' })}>
                {t('Me', { context: 'file-uploader-filter' })}
              </DropdownMenuCheckboxItem>
            )}
            {offersUploaders && <DropdownMenuSeparator />}
            {offersUploaders && uploaders.isLoading && (
              <div className="px-2 py-1.5 text-[12.5px] text-muted-foreground">
                <Loader2 aria-hidden className="mr-1.5 inline size-3.5 animate-spin" />
                {t('Loading …', { context: 'file-search' })}
              </div>
            )}
            {uploaderChoices.map(uploader => (
              <DropdownMenuCheckboxItem
                key={uploader.key}
                checked={values.uploadedBy === uploader.key}
                onCheckedChange={() => onChange({ uploadedBy: values.uploadedBy === uploader.key ? '' : uploader.key, mine: '' })}
              >
                <span className="min-w-0 flex-1 truncate">{uploader.name}</span>
                {typeof uploader.fileCount === 'number' && <span className="text-[12px] text-muted-foreground tabular-nums">{uploader.fileCount}</span>}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {offeredOrigins.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className={filterButtonClass(chosenOrigins.length > 0)} data-slot="file-search-origin-filter">
              <ListFilter aria-hidden />
              {originLabel ? `${t('Origin', { context: 'file-search-filter' })}: ${originLabel}` : t('Origin', { context: 'file-search-filter' })}
              <ChevronDown aria-hidden className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {offeredOrigins.map(origin => (
              <DropdownMenuCheckboxItem key={origin} checked={chosenOrigins.includes(origin)} onSelect={event => event.preventDefault()} onCheckedChange={() => toggleOrigin(origin)}>
                {t(ORIGIN_LABELS[origin], { context: 'file-search-origin' })}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {hasFilters && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(CLEARED_FILE_SEARCH_FILTERS)}>
          <X aria-hidden />
          {t('Clear filters')}
        </Button>
      )}
      <span className="grow" />
      <span role="status" aria-live="polite" className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums" data-slot="file-search-summary">
        {status === 'searching' && aboveHits.length === 0 ? (
          t('Searching …', { context: 'file-search' })
        ) : (
          <>
            <b className="font-bold text-foreground">{t('{count, plural, one {# hit} other {# hits}}', { count: hitCount, context: 'file-search' })}</b>{' '}
            {t('in %place%', { context: 'file-search', replacements: { place: placeLabel } })}
            {seconds !== null ? ` · ${t('%seconds% s', { context: 'file-search', replacements: { seconds } })}` : ''}
          </>
        )}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="sm">
            <ArrowDownUp aria-hidden />
            {isNewestFirst && sortValue === 'best' ? t('Newest first', { context: 'file-search-sort' }) : t(SORT_LABELS[sortValue], { context: 'file-search-sort' })}
            <ChevronDown aria-hidden className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {FILE_SEARCH_SORTS.map(sort => (
            <DropdownMenuCheckboxItem key={sort} checked={sort === sortValue} onCheckedChange={() => onChange({ sort: sort === 'best' ? '' : sort })}>
              {t(SORT_LABELS[sort], { context: 'file-search-sort' })}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="inline-flex rounded-full bg-tint p-0.5">
        <Button type="button" variant="ghost" size="icon-sm" rounded="full" aria-label={t('List', { context: 'file-search-view' })} aria-pressed={!isGrid} onClick={() => setViewChoice('list')} className={cn(!isGrid && 'bg-card shadow-sm')}>
          <List aria-hidden />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" rounded="full" aria-label={t('Grid', { context: 'file-search-view' })} aria-pressed={isGrid} onClick={() => setViewChoice('grid')} className={cn(isGrid && 'bg-card shadow-sm')}>
          <LayoutGrid aria-hidden />
        </Button>
      </span>
    </div>
  );
  const customRange = !showStart && (values.period === 'custom' || values.created === 'custom') && (
    <div className="flex flex-wrap items-end gap-2">
      {values.period === 'custom' && (
        <FilterDateRange
          label={t('Changed', { context: 'file-date' })}
          from={values.from}
          to={values.to}
          onFromChange={from => onChange({ from })}
          onToChange={to => onChange({ to })}
        />
      )}
      {values.created === 'custom' && (
        <FilterDateRange
          label={t('Created', { context: 'file-date' })}
          from={values.createdFrom ?? ''}
          to={values.createdTo ?? ''}
          onFromChange={createdFrom => onChange({ createdFrom })}
          onToChange={createdTo => onChange({ createdTo })}
        />
      )}
    </div>
  );
  // sources that did not apply a filter: named, never dropped silently
  const unappliedNotes = !showStart && (result?.unappliedFilters ?? []).filter(entry => entry.filters.length > 0);
  const unappliedNote = unappliedNotes && unappliedNotes.length > 0 && (
    <div className="flex shrink-0 flex-col gap-1 px-1" data-slot="file-search-unapplied-filters">
      {unappliedNotes.map(entry => (
        <p key={entry.sourceLabel} className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
          <Info aria-hidden className="size-3.5 shrink-0" />
          {t('%source%: %filters% not applied', {
            context: 'file-search',
            replacements: {
              source: entry.sourceLabel,
              filters: fileSearchUnappliedFilterGroupsOf(entry.filters)
                .map(group => (group in FILTER_GROUP_LABELS ? t(FILTER_GROUP_LABELS[group as FileSearchFilterGroup], { context: 'file-search-filter' }) : group))
                .join(', '),
            },
          })}
        </p>
      ))}
    </div>
  );

  // ─── The start panel (empty field) ─────────────────────────────────────────────────────────────────────────────
  const quick = (icon: ReactNode, label: string, onSelect: () => void, trailing?: ReactNode, key?: string) => (
    <button
      key={key}
      type="button"
      onClick={onSelect}
      className="flex h-9 w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 text-left text-[13.5px] hover:bg-tint focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="shrink-0 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing && <span className="shrink-0 pl-3 text-[12px] text-muted-foreground">{trailing}</span>}
    </button>
  );
  const keyRow = (keys: ReactNode, label: string) => (
    <div className="flex h-9 items-center gap-2.5 px-2.5 text-[13.5px]">
      <span className="flex w-24 shrink-0 gap-1">{keys}</span>
      <span className="min-w-0 truncate">{label}</span>
    </div>
  );
  const placeName = (target: FileSearchPlace) => places.find(entry => entry.place === target)?.label ?? '';
  const sectionTitle = (text: string) => <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-bold tracking-[.12em] text-muted-foreground uppercase">{text}</div>;
  const startPanel = (
    <div data-slot="file-search-start" className="surface flex flex-col gap-4 rounded-(--surface-radius,1.5rem) p-4">
      <div className="grid gap-4 md:grid-cols-[1.25fr_1fr_1fr]">
        <div className="min-w-0">
          {sectionTitle(t('Recent searches', { context: 'file-search' }))}
          {recents.length === 0 ? (
            <p className="px-2.5 text-[12.5px] text-muted-foreground">{t('Your searches appear here.', { context: 'file-search' })}</p>
          ) : (
            recents.map(entry =>
              quick(
                <History />,
                entry.q,
                () => onChange({ q: entry.q, place: entry.place }),
                entry.count !== null
                  ? t('in %place% · %count% hits', { context: 'file-search', replacements: { place: placeName(entry.place), count: entry.count } })
                  : placeName(entry.place),
                `${entry.place}:${entry.q}`
              )
            )
          )}
        </div>
        <div className="min-w-0">
          {sectionTitle(t('Narrow down', { context: 'file-search' }))}
          {quick(<ImageIcon />, t('Pictures', { context: 'file-search-quick' }), () => onChange({ families: 'IMAGE' }))}
          {quick(<FileText />, t('PDF documents', { context: 'file-search-quick' }), () => onChange({ families: 'PDF' }))}
          {quick(<Calendar />, t('Changed today', { context: 'file-search-quick' }), () => onChange({ period: 'today' }))}
          {quick(<Calendar />, t('Last 7 days', { context: 'file-search-period' }), () => onChange({ period: 'week' }))}
        </div>
        <div className="hidden min-w-0 sm:block">
          {sectionTitle(t('Keys', { context: 'file-search' }))}
          {keyRow(
            <>
              <Kbd>/</Kbd>
              <Kbd>⌘K</Kbd>
            </>,
            t('Open the search', { context: 'file-search' })
          )}
          {keyRow(
            <>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
            </>,
            t('Choose a hit', { context: 'file-search' })
          )}
          {keyRow(<Kbd>↵</Kbd>, t('Preview', { context: 'file-search' }))}
          {keyRow(
            <>
              <Kbd>⌘</Kbd>
              <Kbd>↵</Kbd>
            </>,
            t('Show in folder', { context: 'file-search' })
          )}
          {keyRow(<Kbd>Tab</Kbd>, t('Search one place wider', { context: 'file-search' }))}
        </div>
      </div>
      {opened.length > 0 && (
        <>
          <div className="h-px bg-border" />
          <div>
            {sectionTitle(t('Recently opened', { context: 'file-search' }))}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {opened.map(entry => (
                <button
                  key={`${String(entry.areaKey)}:${String(entry.fileId)}`}
                  type="button"
                  disabled={!onOpenRecentFile}
                  onClick={() => onOpenRecentFile?.(entry)}
                  className="flex w-28 shrink-0 flex-col items-center gap-1.5 rounded-xl p-1.5 text-center hover:bg-tint focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex aspect-[4/3] w-full items-center justify-center rounded-[10px] bg-tint">
                    <FileFamilyIcon family={entry.family} extension={entry.extension} size="md" />
                  </span>
                  <span className="line-clamp-2 w-full text-[12px] font-semibold break-words">{entry.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <p className="flex items-start gap-2 px-2.5 text-[12.5px] text-muted-foreground">
        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        {t('Every search looks at names, content and meaning. Write as you speak; the place is chosen under the field.', { context: 'file-search' })}
      </p>
    </div>
  );

  // ─── Hits ──────────────────────────────────────────────────────────────────────────────────────────────────────
  const optionProps = (hit: FileSearchHitView, index: number) => ({
    id: `${listId}-${index}`,
    role: 'option' as const,
    'aria-selected': active === hit,
    'data-hit-key': fileSearchHitKeyOf(hit),
    onClick: () => {
      setActiveIndex(index);
      if (!isWide()) setSheetOpen(true);
    },
    onDoubleClick: () => openHit(hit, 'open'),
  });
  const renderRow = (hit: FileSearchHitView, index: number) => (
    <FileSearchHitRow
      key={fileSearchHitKeyOf(hit)}
      {...optionProps(hit, index)}
      hit={fileSearchHitDataOf(hit)}
      labels={hitLabels}
      selected={active === hit}
      showReason={!isNewestFirst}
      icon={<FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="md" />}
      badge={<FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="xs" />}
      picture={<QueuedHitPicture hit={hit} fit="cover" fallback={<FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="md" />} />}
      meta={
        <>
          <DateCell value={hit.file.updatedAt ?? hit.file.createdAt ?? null} format="date" />
          <br />
          {fileSizeLabelOf(hit.file)}
        </>
      }
      className="cursor-pointer hover:bg-foreground/5"
    />
  );
  const renderTile = (hit: FileSearchHitView, index: number) => (
    <FileSearchHitTile
      key={fileSearchHitKeyOf(hit)}
      {...optionProps(hit, index)}
      hit={fileSearchHitDataOf(hit)}
      labels={hitLabels}
      selected={active === hit}
      icon={<FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="preview" />}
      imageFit={tileImageFit}
      picture={<QueuedHitPicture hit={hit} fit={tileImageFit} fallback={<FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="preview" />} />}
      className="cursor-pointer hover:bg-foreground/5"
    />
  );
  const renderHits = (list: readonly FileSearchHitView[], offset: number) =>
    isGrid ? (
      // one minimum tile width in every layout: a narrow pane (the preview column open, a phone) shows fewer columns, never
      // tiles narrower than a name's kept end (viewport breakpoints gave five ~60 px tiles in a 370 px pane)
      <div data-slot="file-search-hit-grid" className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-1.5">
        {list.map((hit, index) => renderTile(hit, offset + index))}
      </div>
    ) : (
      list.map((hit, index) => renderRow(hit, offset + index))
    );
  const skeletons = (
    <div aria-hidden>
      {[52, 40].map(width => (
        <div key={width} className="flex gap-3 p-2.5">
          <Skeleton className="size-[52px] rounded-xl" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
            <Skeleton className="h-2.5 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
  const footer = (icon: ReactNode, text: ReactNode, action?: ReactNode, key?: string) => (
    <div key={key} className="flex items-start gap-2.5 border-t px-2 pt-2.5 pb-0.5 text-[13px] leading-[18px]">
      <span className="mt-px shrink-0 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <span className="min-w-0 flex-1 text-muted-foreground">{text}</span>
      {action}
    </div>
  );
  const unreadable = result?.unreadable ?? null;
  const unreadableText = (() => {
    if (!unreadable || unreadable.total <= 0) return null;
    const pdfs = unreadable.scannedPdfs ?? null;
    const pictures = unreadable.picturesWithoutDescription ?? null;
    if (pdfs !== null && pictures !== null)
      return t('%pdfs% scanned PDFs without text and %pictures% pictures without a description are found by their name only.', {
        context: 'file-search',
        replacements: { pdfs, pictures },
      });
    return t('{count, plural, one {# file is} other {# files are}} found by name only: the search cannot read their content yet.', { count: unreadable.total, context: 'file-search' });
  })();
  const widerWithMore = (() => {
    const order = places.map(entry => entry.place);
    for (let index = order.indexOf(place) + 1; index < order.length; index++) {
      const other = state.places[order[index]!];
      if (other?.status === 'done' && typeof other.count === 'number' && other.count > hitCount) return { place: order[index]!, count: other.count };
    }
    return null;
  })();
  const elsewhere = places.filter(entry => entry.place !== place && (state.places[entry.place]?.count ?? 0) > 0);
  const othersSearching = places.some(entry => entry.place !== place && state.places[entry.place]?.status === 'searching');
  const belowCutCount = result?.belowCutCount ?? 0;
  const footers: ReactNode[] = [];
  if (status !== 'searching' && listed.length > 0) {
    if (belowCutCount > 0 && values.weaker !== '1')
      footers.push(
        footer(
          <ListFilter />,
          <b className="font-semibold text-foreground">{t('{count, plural, one {# weaker hit hidden} other {# weaker hits hidden}}', { count: belowCutCount, context: 'file-search' })}</b>,
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ weaker: '1' })}>
            {t('Show', { context: 'file-search-weaker' })}
          </Button>,
          'weaker'
        )
      );
    if (result?.hasMore)
      footers.push(
        footer(
          <List />,
          t('More hits than shown.', { context: 'file-search' }),
          <Button type="button" variant="ghost" size="sm" onClick={result.onLoadMore} disabled={result.isLoadingMore === true || !result.onLoadMore} loading={result.isLoadingMore === true}>
            {t('Load more hits', { context: 'file-search' })}
          </Button>,
          'more'
        )
      );
    if (widerWithMore)
      footers.push(
        footer(
          <Layers />,
          t('{count, plural, one {# hit} other {# hits}} in “%place%”.', { count: widerWithMore.count, context: 'file-search-wider', replacements: { place: placeName(widerWithMore.place) } }),
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ place: widerWithMore.place })}>
            {t('Search there', { context: 'file-search' })}
            <Kbd>Tab</Kbd>
          </Button>,
          'wider'
        )
      );
  }
  if (status === 'done' && unreadableText) footers.push(footer(<ScanText />, unreadableText, undefined, 'unreadable'));
  if (result?.note && (status === 'done' || listed.length > 0))
    footers.push(
      footer(
        options.renderPlaceMark?.(place) ?? <AlertTriangle />,
        result.note,
        result.onRetry ? (
          <Button type="button" variant="ghost" size="sm" onClick={result.onRetry}>
            <RefreshCw aria-hidden />
            {t('Try again')}
          </Button>
        ) : undefined,
        'note'
      )
    );

  const emptyState = (icon: ReactNode, title: string, text: string, actions?: ReactNode) => (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center" data-slot="file-search-empty">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-brand text-surface-brand-foreground [&_svg]:size-5">{icon}</span>
      <b className="text-[15px]">{title}</b>
      <p className="max-w-md text-[13px] text-muted-foreground">{text}</p>
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
  let body: ReactNode;
  if (status === 'error' || status === 'unavailable') {
    // a failure never shows a server's raw text: a plain sentence, the raw text at most behind "Details" (admins)
    const detail = status === 'error' && options.showErrorDetails ? (result?.errorDetail ?? null) : null;
    body = emptyState(
      <AlertTriangle />,
      t('“%place%” could not be searched', { context: 'file-search', replacements: { place: placeLabel } }),
      status === 'unavailable' && result?.note ? result.note : t('The place did not answer. The other places are not affected.', { context: 'file-search' }),
      result?.onRetry || detail ? (
        <>
          {result?.onRetry && (
            <Button type="button" variant="secondary" size="sm" onClick={result.onRetry}>
              <RefreshCw aria-hidden />
              {t('Try again')}
            </Button>
          )}
          {detail && (
            <details className="w-full max-w-md text-left text-[12px] text-muted-foreground" data-slot="file-search-error-detail">
              <summary className="cursor-pointer text-center font-semibold">{t('Details', { context: 'file-search-error' })}</summary>
              <pre className="mt-2 overflow-x-auto rounded-xl bg-tint p-2 whitespace-pre-wrap">{detail}</pre>
            </details>
          )}
        </>
      ) : undefined
    );
  } else if (listed.length === 0 && status === 'searching') {
    body = (
      <>
        <div className="mx-2 mt-1 mb-1.5 h-[3px] overflow-hidden rounded-full bg-tint-strong" aria-hidden>
          <i className="block h-full w-2/5 animate-pulse rounded-full bg-brand-emphasis motion-reduce:animate-none" />
        </div>
        {skeletons}
      </>
    );
  } else if (listed.length === 0 && request) {
    if (elsewhere.length > 0 || othersSearching) {
      body = emptyState(
        <Folder />,
        t('Nothing in “%place%” matches “%q%”', { context: 'file-search', replacements: { place: placeLabel, q: request.q } }),
        elsewhere.length > 0
          ? t('Names, content and meaning were searched here. Other places have hits.', { context: 'file-search' })
          : t('Names, content and meaning were searched here. The other places are still searching.', { context: 'file-search' }),
        elsewhere.map((entry, index) => {
          const Icon = PLACE_ICONS[entry.place];
          return (
            <Button key={entry.place} type="button" variant={index === 0 ? 'cta' : 'secondary'} size="sm" onClick={() => onChange({ place: entry.place })}>
              {options.renderPlaceMark?.(entry.place) ?? <Icon aria-hidden />}
              {t('{count, plural, one {# hit} other {# hits}} in “%place%”', { count: state.places[entry.place]?.count ?? 0, context: 'file-search-wider', replacements: { place: entry.label } })}
            </Button>
          );
        })
      );
    } else {
      body = emptyState(
        <Search />,
        request.q !== '' ? t('Nothing found for “%q%”', { context: 'file-search', replacements: { q: request.q } }) : t('Nothing found', { context: 'file-search' }),
        t('Searched names, content and meaning in “%place%”.', { context: 'file-search', replacements: { place: placeLabel } }),
        <>
          {options.onAsk && request.q !== '' && (
            <Button type="button" variant="secondary" size="sm" onClick={ask}>
              <Sparkles aria-hidden />
              {askLabel}
            </Button>
          )}
          {hasFilters && (
            <Button type="button" variant="secondary" size="sm" onClick={() => onChange(CLEARED_FILE_SEARCH_FILTERS)}>
              <X aria-hidden />
              {t('Clear filters')}
            </Button>
          )}
        </>
      );
    }
  } else {
    const namesPhase = status === 'searching' || result?.phase === 'names';
    body = (
      <>
        <div className="flex h-8 shrink-0 items-center gap-2 px-2 text-[11px] font-bold tracking-[.12em] whitespace-nowrap text-muted-foreground uppercase">
          {namesPhase && !isNewestFirst
            ? t('In the name', { context: 'file-search' })
            : isNewestFirst && sortValue === 'best'
              ? t('Newest first', { context: 'file-search-sort' })
              : isQuestion
                ? t('Matches the meaning', { context: 'file-search' })
                : t(SORT_LABELS[sortValue], { context: 'file-search-sort' })}
          <span className="tracking-normal text-foreground tabular-nums">{aboveHits.length}</span>
          {namesPhase && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-tint px-2 py-0.5 text-[11.5px] font-semibold tracking-normal normal-case">
              <Loader2 aria-hidden className="size-3 animate-spin motion-reduce:animate-none" />
              {t('Content and meaning …', { context: 'file-search' })}
            </span>
          )}
        </div>
        {namesPhase && (
          <div className="mx-2 mb-1.5 h-[3px] overflow-hidden rounded-full bg-tint-strong" aria-hidden>
            <i className="block h-full w-2/5 animate-pulse rounded-full bg-brand-emphasis motion-reduce:animate-none" />
          </div>
        )}
        {renderHits(aboveHits, 0)}
        {namesPhase && !isGrid && skeletons}
        {belowHits.length > 0 && (
          <>
            <div className="mt-2 flex h-8 items-center gap-2 border-t px-2 text-[11px] font-bold tracking-[.12em] text-muted-foreground uppercase">
              {t('Weaker hits', { context: 'file-search' })}
              <span className="tracking-normal text-foreground tabular-nums">{belowHits.length}</span>
              <span className="grow" />
              <Button type="button" variant="ghost" size="xs" onClick={() => onChange({ weaker: '' })} className="tracking-normal normal-case">
                {t('Hide', { context: 'file-search-weaker' })}
              </Button>
            </div>
            {renderHits(belowHits, aboveHits.length)}
          </>
        )}
      </>
    );
  }

  // ─── Preview ───────────────────────────────────────────────────────────────────────────────────────────────────
  const previewOf = (hit: FileSearchHitView) => {
    const passages = fileSearchPassagesOf(hit);
    const reason = fileSearchReasonOf(hit);
    // a description, tags or caption match is the whole reason for the hit: shown in full, a long one folded with "More"
    const descriptionMatch = isFileSearchDescriptionMatch(hit) ? (passages[0] ?? null) : null;
    const hitKey = fileSearchHitKeyOf(hit);
    const descriptionFoldable = descriptionMatch !== null && isFileSearchDescriptionFoldable(descriptionMatch.passage);
    const descriptionUnfolded = unfoldedDescriptionKey === hitKey;
    const picture = hit.file.previewUrl ?? hit.file.tileUrl ?? hit.file.thumbnailUrl ?? null;
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3" data-slot="file-search-preview" data-hit-key={fileSearchHitKeyOf(hit)}>
        {/* the picture and the name open the file's details (its drawer in its folder), the path its folder: real buttons */}
        <button
          type="button"
          onClick={() => openHit(hit, 'open')}
          aria-label={t('Open %name%', { context: 'file-search-preview', replacements: { name: hit.file.name } })}
          data-slot="file-search-preview-picture"
          className={cn(FILE_SEARCH_PREVIEW_LINK_CLASS, 'relative flex h-48 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-tint lg:h-58')}
        >
          {picture ? (
            <img src={picture} alt={t('Preview of %name%', { replacements: { name: hit.file.name } })} className={cn('size-full', tileImageFit === 'contain' || isFileSearchPicture(hit.file) ? 'object-contain' : 'object-cover object-top')} />
          ) : hit.file.previewExcerpt ? (
            <pre className="size-full overflow-hidden bg-surface-warm p-3 text-left font-mono text-[11.5px] leading-[19px] whitespace-pre-wrap">{hit.file.previewExcerpt}</pre>
          ) : (
            <FileFamilyIcon family={hit.file.family} extension={hit.file.extension} size="lg" />
          )}
        </button>
        <h3 className="text-[15px] leading-[21px] font-bold break-words">
          <button
            type="button"
            onClick={() => openHit(hit, 'open')}
            data-slot="file-search-preview-name"
            className={cn(FILE_SEARCH_PREVIEW_LINK_CLASS, 'cursor-pointer rounded-md text-left break-words hover:underline hover:underline-offset-3')}
          >
            {hit.file.name}
          </button>
        </h3>
        <button
          type="button"
          onClick={() => openHit(hit, 'folder')}
          aria-label={t('Show the folder %place%', { context: 'file-search-preview', replacements: { place: placeTrail(hit).filter(part => part !== '').join(' › ') } })}
          data-slot="file-search-preview-place"
          className={cn(FILE_SEARCH_PREVIEW_LINK_CLASS, 'flex min-w-0 cursor-pointer items-center gap-1.5 self-start rounded-md text-left text-[12.5px] font-medium text-muted-foreground hover:text-foreground hover:underline hover:underline-offset-3')}
        >
          <Folder aria-hidden className="size-3.5 shrink-0" />
          <FileSearchPlacePath parts={placeTrail(hit)} />
        </button>
        {passages.length > 0 && (
          <div className={cn('flex shrink-0 flex-col gap-1.5 rounded-2xl p-3 text-[12.5px]', reason?.kind === 'meaning' ? 'bg-surface-brand' : 'bg-surface-highlight')}>
            <span className="flex items-center gap-1.5 font-bold">
              {reason?.kind === 'meaning' ? <Sparkles aria-hidden className="size-3.5" /> : <FileText aria-hidden className="size-3.5" />}
              {t('{count, plural, one {# match in this file} other {# matches in this file}}', { count: passages.length, context: 'file-search' })}
            </span>
            {descriptionMatch ? (
              <div className="flex flex-col items-start gap-1 px-2 py-1" data-slot="file-search-description-match" data-folded={descriptionFoldable && !descriptionUnfolded ? '' : undefined}>
                <p className={cn('min-w-0 break-words whitespace-pre-line text-muted-foreground', descriptionFoldable && !descriptionUnfolded && 'line-clamp-6')}>
                  <FileSearchMarkedText text={descriptionMatch.passage} ranges={descriptionMatch.highlights} meaningText={hit.meaningMatchText} />
                </p>
                {descriptionFoldable && (
                  <button
                    type="button"
                    aria-expanded={descriptionUnfolded}
                    onClick={() => setUnfoldedDescriptionKey(descriptionUnfolded ? null : hitKey)}
                    className="rounded-md font-semibold text-brand-ink underline underline-offset-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {descriptionUnfolded ? t('Less', { context: 'file-search-description' }) : t('More', { context: 'file-search-description' })}
                  </button>
                )}
              </div>
            ) : (
            <ul className="flex flex-col gap-0.5">
              {passages.map((passage, index) => {
                const where = locationLabel(fileSearchLocationOf(passage));
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: the matches of one file never reorder
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => openAt(hit, passage)}
                      className="flex w-full items-baseline gap-2.5 rounded-lg px-2 py-1 text-left hover:bg-tint focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <b className="w-16 shrink-0 font-bold tabular-nums">{where ?? t('Match', { context: 'file-search' })}</b>
                      <span className="line-clamp-2 min-w-0 text-muted-foreground">
                        <FileSearchMarkedText text={passage.passage} ranges={passage.highlights} meaningText={index === 0 ? hit.meaningMatchText : null} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            )}
          </div>
        )}
        <p className="text-[12px] leading-[18px] text-muted-foreground">
          {[
            t(FILE_FAMILY_LABELS[hit.file.family]),
            fileSizeLabelOf(hit.file),
            hit.file.uploadedBy ? t('by %name%', { context: 'file-search', replacements: { name: hit.file.uploadedBy } }) : null,
          ]
            .filter(Boolean)
            .join(' · ')}
          {(hit.file.updatedAt ?? hit.file.createdAt) && (
            <>
              {' · '}
              <DateCell value={hit.file.updatedAt ?? hit.file.createdAt ?? null} />
            </>
          )}
        </p>
        <div className="mt-auto flex shrink-0 flex-wrap items-center gap-2">
          <Button type="button" variant="ink" size="sm" onClick={() => openHit(hit, 'open')}>
            <Eye aria-hidden />
            {t('Open', { context: 'file-action' })}
            <span className="hidden lg:inline-flex">
              <Kbd>↵</Kbd>
            </span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => openHit(hit, 'folder')}>
            <FolderOpen aria-hidden />
            {t('Show in folder', { context: 'file-search' })}
            <span className="hidden lg:inline-flex">
              <Kbd>⌘↵</Kbd>
            </span>
          </Button>
        </div>
      </div>
    );
  };

  // the banner spans the whole row in every layout: a grid parent (the picture grid, a host's grid) gives it every column
  const askBanner = isQuestion && request && (
    <div className="col-span-full mx-0.5 mb-2 flex shrink-0 flex-wrap items-center gap-3 rounded-2xl bg-card px-3 py-2.5 shadow-sm ring-2 ring-brand-emphasis" data-slot="file-search-ask">
      <Sparkles aria-hidden className="size-5 shrink-0 text-brand-ink" />
      <span className="min-w-0 flex-1 text-[13px] text-muted-foreground">
        <b className="block text-[14px] text-foreground">{t('This is a question. Ask the assistant?', { context: 'file-search' })}</b>
        {t('It reads the best hits and answers with them as sources.', { context: 'file-search' })}
      </span>
      <Button type="button" variant="cta" size="sm" onClick={ask}>
        {askLabel}
        <Kbd>⌘↵</Kbd>
      </Button>
    </div>
  );
  const correctionLink = (text: string, onSelect: () => void) => (
    <button
      type="button"
      onClick={onSelect}
      className="font-semibold text-brand-ink underline underline-offset-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {text}
    </button>
  );
  const correctedQuery = result?.correctedQuery?.trim() ? result.correctedQuery.trim() : null;
  const didYouMean = result?.didYouMean?.trim() && request && result.didYouMean.trim() !== request.q ? result.didYouMean.trim() : null;
  const correction =
    request && correctedQuery && correctedQuery !== request.q ? (
      <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-x-2 text-[13.5px]" data-slot="file-search-correction" data-correction="corrected">
        <Sparkles aria-hidden className="size-4 text-brand-ink" />
        <span className="text-muted-foreground">
          {t('Showing results for', { context: 'file-search-correction' })} <b className="font-semibold text-foreground">{correctedQuery}</b>
        </span>
        {onSearchLiteral && (
          <>
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>
            <span className="text-muted-foreground">{t('Search for', { context: 'file-search-correction' })}</span>
            {correctionLink(request.q, onSearchLiteral)}
            <span className="text-muted-foreground">{t('instead', { context: 'file-search-correction' })}</span>
          </>
        )}
      </div>
    ) : didYouMean ? (
      <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-x-2 text-[13.5px]" data-slot="file-search-correction" data-correction="suggested">
        <Sparkles aria-hidden className="size-4 text-brand-ink" />
        <span className="text-muted-foreground">{t('Did you mean', { context: 'file-search' })}</span>
        {correctionLink(didYouMean, () => onChange({ q: didYouMean }))}
        <span className="text-muted-foreground">?</span>
      </div>
    ) : null;
  const uncertainNote = result?.isMeaningUncertain === true && status !== 'error' && (
    <p className="flex shrink-0 items-center gap-2 px-1 text-[12.5px] text-muted-foreground" data-slot="file-search-uncertain">
      <Sparkles aria-hidden className="size-3.5 shrink-0" />
      {t('Nothing certain found: the hits by meaning are only guesses.', { context: 'file-search' })}
    </p>
  );

  return (
    <div data-slot="file-search" className="flex min-w-0 flex-col gap-3">
      {field}
      {showStart ? (
        startPanel
      ) : (
        <>
          {placeTabs}
          {setTabs}
          {correction}
          {uncertainNote}
          {filterRow}
          {customRange}
          {unappliedNote}
          <div className="flex min-w-0 gap-4">
            <div className="surface flex min-w-0 flex-1 flex-col rounded-(--surface-radius,1.5rem) p-2.5" data-slot="file-search-results" data-view={isGrid ? 'grid' : 'list'}>
              {askBanner}
              <div
                ref={listRef}
                id={listId}
                role="listbox"
                tabIndex={listed.length > 0 ? 0 : -1}
                aria-label={t('Hits in %place%', { context: 'file-search', replacements: { place: placeLabel } })}
                aria-activedescendant={activeId}
                aria-busy={status === 'searching'}
                onKeyDown={event => runKey(event, false)}
                className="flex min-w-0 flex-col rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {body}
              </div>
              {footers}
            </div>
            {active && (
              <aside className={FILE_SEARCH_PREVIEW_COLUMN_CLASS} data-file-search-preview-column="" aria-label={t('Preview', { context: 'file-search' })}>
                {previewOf(active)}
              </aside>
            )}
          </div>
          <Sheet open={sheetOpen && active !== null} onOpenChange={setSheetOpen}>
            <SheetContent side="bottom" className="max-h-[85vh] rounded-t-[26px] p-4 pt-6 lg:hidden">
              <SheetTitle className="sr-only">{t('Preview', { context: 'file-search' })}</SheetTitle>
              {active && previewOf(active)}
            </SheetContent>
          </Sheet>
        </>
      )}
    </div>
  );
};
