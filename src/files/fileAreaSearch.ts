// One search over many areas as pure state: each area answers on its own (its own request, its own continuation), so a
// slow area never holds back the others, and an area that is still searching, cannot be reached, failed or cannot
// apply a filter is named, never dropped. No React; a host's search hook keeps this state and the manager draws it.
import type { FileAreaKey, FileFamily } from './fileView.ts';

/** What the reader asked for (the manager's search field, scope, filters and the content switch). */
export interface FileAreaSearchRequest {
  q: string;
  /** A key of `FileAreaSearchOptions.scopes` (`''` without scopes). */
  scope: string;
  family?: FileFamily;
  /** `YYYY-MM-DD`: changed on or after / on or before. */
  changedFrom?: string;
  changedTo?: string;
  minSizeBytes?: number;
  maxSizeBytes?: number;
  /** Also in the content of the files, where an area can (default on). */
  inContent: boolean;
}

/** The state of one area's search. */
export type FileAreaSearchStatus = 'searching' | 'done' | 'error' | 'unavailable';

/** One area's search: its hits so far, whether more can be loaded, and what it could not do. */
export interface FileAreaSearchProgress<Hit> {
  status: FileAreaSearchStatus;
  hits: readonly Hit[];
  /** The area's own continuation; `null` = nothing more. */
  continuation: string | null;
  isLoadingMore: boolean;
  /** Filters the area did not apply (named under its group). */
  unsupportedFilters: readonly string[];
  /** The area stopped early (its own limit): more hits may exist than it could look at. */
  isCut: boolean;
  /** Why the area answered nothing (`error`, `unavailable`). */
  reason: string | null;
}

/** The searches of all areas of one request, by area key. */
export type FileAreaSearchProgressMap<Hit> = ReadonlyMap<string, FileAreaSearchProgress<Hit>>;

export type FileAreaSearchEvent<Hit> =
  /** A new request: these areas search, the others are skipped and named as not searched. */
  | { type: 'started'; areaKeys: readonly FileAreaKey[]; unavailable?: ReadonlyMap<string, string> }
  /** One page of one area (the first or a further one). */
  | { type: 'pageArrived'; areaKey: FileAreaKey; hits: readonly Hit[]; continuation: string | null; unsupportedFilters?: readonly string[]; isCut?: boolean; append: boolean }
  | { type: 'failed'; areaKey: FileAreaKey; reason: string }
  | { type: 'moreRequested'; areaKey: FileAreaKey };

const emptyProgress = <Hit>(status: FileAreaSearchStatus, reason: string | null = null): FileAreaSearchProgress<Hit> => ({
  status,
  hits: [],
  continuation: null,
  isLoadingMore: false,
  unsupportedFilters: [],
  isCut: false,
  reason,
});

/** The next state of a search over areas. Events of an area that is not part of the request are ignored. */
export const reduceFileAreaSearch = <Hit>(state: FileAreaSearchProgressMap<Hit>, event: FileAreaSearchEvent<Hit>): FileAreaSearchProgressMap<Hit> => {
  if (event.type === 'started') {
    const next = new Map<string, FileAreaSearchProgress<Hit>>();
    for (const areaKey of event.areaKeys) next.set(String(areaKey), emptyProgress<Hit>('searching'));
    for (const [areaKey, reason] of event.unavailable ?? []) next.set(areaKey, emptyProgress<Hit>('unavailable', reason));
    return next;
  }
  const key = String(event.areaKey);
  const current = state.get(key);
  if (!current) return state;
  const next = new Map(state);
  if (event.type === 'pageArrived') {
    next.set(key, {
      status: 'done',
      hits: event.append ? [...current.hits, ...event.hits] : [...event.hits],
      continuation: event.continuation,
      isLoadingMore: false,
      unsupportedFilters: event.unsupportedFilters ?? current.unsupportedFilters,
      isCut: event.isCut ?? false,
      reason: null,
    });
  } else if (event.type === 'failed') {
    // a failing further page keeps the hits that arrived; a failing first page names the area
    next.set(key, current.hits.length > 0 ? { ...current, isLoadingMore: false, reason: event.reason } : { ...emptyProgress<Hit>('error', event.reason) });
  } else {
    if (current.status !== 'done' || current.continuation === null || current.isLoadingMore) return state;
    next.set(key, { ...current, isLoadingMore: true });
  }
  return next;
};

/** The line above the groups: hits, areas with hits, areas still searching, areas not searched (unavailable or failed). */
export interface FileAreaSearchSummary {
  hitCount: number;
  areaCount: number;
  areasWithHits: number;
  areasSearching: number;
  areasNotSearched: number;
}

export const summarizeFileAreaSearch = <Hit>(state: FileAreaSearchProgressMap<Hit>): FileAreaSearchSummary => {
  let hitCount = 0;
  let areasWithHits = 0;
  let areasSearching = 0;
  let areasNotSearched = 0;
  for (const progress of state.values()) {
    hitCount += progress.hits.length;
    if (progress.hits.length > 0) areasWithHits++;
    if (progress.status === 'searching') areasSearching++;
    if (progress.status === 'unavailable' || progress.status === 'error') areasNotSearched++;
  }
  return { hitCount, areaCount: state.size, areasWithHits, areasSearching, areasNotSearched };
};

/** Whether a request asks for anything (words or a filter); a blank one runs no search. */
export const isFileAreaSearchRequestActive = (request: FileAreaSearchRequest | null | undefined): request is FileAreaSearchRequest =>
  request !== null &&
  request !== undefined &&
  (request.q.trim() !== '' ||
    request.family !== undefined ||
    request.changedFrom !== undefined ||
    request.changedTo !== undefined ||
    request.minSizeBytes !== undefined ||
    request.maxSizeBytes !== undefined);

/** The size filter of the search (the manager's choices), as byte bounds. */
export const FILE_AREA_SEARCH_SIZES = {
  small: { maxSizeBytes: 1024 * 1024 },
  medium: { minSizeBytes: 1024 * 1024, maxSizeBytes: 25 * 1024 * 1024 },
  large: { minSizeBytes: 25 * 1024 * 1024 },
} as const satisfies Readonly<Record<string, { minSizeBytes?: number; maxSizeBytes?: number }>>;

export type FileAreaSearchSize = keyof typeof FILE_AREA_SEARCH_SIZES;
