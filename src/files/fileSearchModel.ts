// The drive file search as pure data: one field that always looks at name, content and meaning; the place is the only
// choice (the open folder with its subfolders → the area → all areas → connected drives), every place answers its own
// count; one list, best first, the reason and the marked words at each hit; weak hits folded below the cut. No React:
// `FileSearch` draws it, a host's search hook fills `FileSearchState`, the tests read it directly.
import type { FileSearchHitData, FileSearchHitTextFields, FileSearchPassageView } from '../search-hit/searchHitModel.ts';
import { FILE_FAMILIES, type FileAreaKey, type FileFamily, type FileView } from './fileView.ts';

// the hit's reason and marks live in the standalone `./search-hit` entry; ./files offers them too
export {
  FILE_SEARCH_RANK_CLASSES,
  fileSearchLocationOf,
  fileSearchMiddleTruncatedSegmentsOf,
  fileSearchReasonOf,
  fileSearchTextSegmentsOf,
} from '../search-hit/searchHitModel.ts';
export type {
  FileSearchHitTextFields,
  FileSearchLocation,
  FileSearchLocationKind,
  FileSearchPassageView,
  FileSearchRankClass,
  FileSearchReason,
  FileSearchReasonKind,
  FileSearchTextRange,
  FileSearchTextSegment,
} from '../search-hit/searchHitModel.ts';

// ─── Places ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Where a search looks, narrowest first: the open folder with its subfolders, the area, every area, connected drives. */
export const FILE_SEARCH_PLACES = ['folder', 'area', 'all', 'drives'] as const;
export type FileSearchPlace = (typeof FILE_SEARCH_PLACES)[number];

/** The drive service's scope kind of each place (`DriveSearchScope::KIND_*` of ddd-clouddrive). */
export const FILE_SEARCH_PLACE_SCOPE_KINDS: Readonly<Record<FileSearchPlace, string>> = {
  folder: 'FOLDER',
  area: 'SPACE',
  all: 'ALL_SPACES',
  drives: 'CONNECTED_DRIVE',
};

/** The place of a scope kind of the drive service (`FOLDER`, `SPACE`, `ALL_SPACES`, `CONNECTED_DRIVE`); null for another. */
export const fileSearchPlaceOfScopeKind = (kind: string | null | undefined): FileSearchPlace | null => {
  const entry = Object.entries(FILE_SEARCH_PLACE_SCOPE_KINDS).find(([, scopeKind]) => scopeKind === kind);
  return entry ? (entry[0] as FileSearchPlace) : null;
};

export interface FileSearchPlacesInput {
  /** A folder below the area's root is open (at the root the folder place is the area). */
  hasOpenFolder: boolean;
  /** The reader has more than one area (else "all areas" is the area). */
  hasSeveralAreas: boolean;
  /** Connected drives can be searched (the host's `FileSearchOptions.connectedDrives`). */
  hasConnectedDrives: boolean;
}

/** The places of the tab bar, narrowest first; the first is where a search starts. */
export const fileSearchPlacesOf = ({ hasOpenFolder, hasSeveralAreas, hasConnectedDrives }: FileSearchPlacesInput): FileSearchPlace[] =>
  FILE_SEARCH_PLACES.filter(place => (place === 'folder' ? hasOpenFolder : place === 'all' ? hasSeveralAreas : place === 'drives' ? hasConnectedDrives : true));

/** The place one step wider than `place` (Tab), `null` at the widest. A place that is not offered starts at the first. */
export const widenFileSearchPlace = (place: FileSearchPlace, places: readonly FileSearchPlace[]): FileSearchPlace | null => {
  const index = places.indexOf(place);
  if (index < 0) return places[0] ?? null;
  return places[index + 1] ?? null;
};

// ─── Hits ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** One hit of the search, as the host's search hook answers it (the drive's list item, mapped). */
export interface FileSearchHitView extends FileSearchHitTextFields {
  file: FileView;
  /** The area the file lies in (opening it, "Show in folder"). */
  areaKey: FileAreaKey;
  /** The area's name: the first step of the place shown at the hit. */
  areaName: string;
  /** The folders below the area's root down to the file's folder (`['Team', 'assets']`; empty = the root). */
  folderNames: readonly string[];
  /** The folder as the manager's URL names it (`/Team/assets`; `/` = the root). */
  folderParam: string;
  /** The score inside the rank class (higher = better), comparable within one answer only. */
  score?: number | null;
  /** Further matched places of the same file (the preview lists them, each one jumpable). */
  furtherMatches?: readonly FileSearchPassageView[] | null;
  /** The hit lies below the quality cut (answered only when the weaker hits were asked for). */
  isBelowCut?: boolean;
  /** How close the hit's meaning is to the query (0–1); carried for hosts and diagnostics, not shown. */
  meaningSimilarity?: number | null;
}

/** The plain data of the `./search-hit` row and tile for a hit of the file manager. */
export const fileSearchHitDataOf = (hit: FileSearchHitView): FileSearchHitData => ({
  name: hit.file.name,
  placePath: [hit.areaName, ...hit.folderNames],
  thumbnailUrl: hit.file.thumbnailUrl ?? hit.file.tileUrl ?? null,
  isPicture: isFileSearchPicture(hit.file),
  isBelowCut: hit.isBelowCut === true,
  rankClass: hit.rankClass ?? null,
  matchedBy: hit.matchedBy ?? null,
  nameHighlights: hit.nameHighlights ?? null,
  passage: hit.passage ?? null,
  passageHighlights: hit.passageHighlights ?? null,
  page: hit.page ?? null,
  pageKind: hit.pageKind ?? null,
  line: hit.line ?? null,
  meaningMatchText: hit.meaningMatchText ?? null,
  translatedTerm: hit.translatedTerm ?? null,
});

/** Every matched place of a hit: its own passage first, then the further ones (the preview's "N matches in this file"). */
export const fileSearchPassagesOf = (hit: FileSearchHitView): FileSearchPassageView[] => {
  const own: FileSearchPassageView[] = hit.passage
    ? [{ passage: hit.passage, highlights: hit.passageHighlights ?? null, page: hit.page ?? null, pageKind: hit.pageKind ?? null, line: hit.line ?? null }]
    : [];
  return [...own, ...(hit.furtherMatches ?? []).filter(match => match.passage !== '')];
};

// ─── The list ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** A hit's key in the list (area and file). */
export const fileSearchHitKeyOf = (hit: Pick<FileSearchHitView, 'areaKey' | 'file'>): string => `${String(hit.areaKey)}:${String(hit.file.id)}`;

/**
 * The hits in a stable order: those already shown keep their order at the top (name hits arrive first, content and
 * meaning hits are added below them, nothing that was read jumps), the new ones follow in the order of the answer.
 * `shownKeys` is the order shown before (empty for a new request).
 */
export const stableFileSearchOrderOf = <Hit extends Pick<FileSearchHitView, 'areaKey' | 'file'>>(shownKeys: readonly string[], hits: readonly Hit[]): Hit[] => {
  if (shownKeys.length === 0) return [...hits];
  const byKey = new Map(hits.map(hit => [fileSearchHitKeyOf(hit), hit]));
  const kept = shownKeys.flatMap(key => {
    const hit = byKey.get(key);
    return hit ? [hit] : [];
  });
  const shown = new Set(shownKeys);
  return [...kept, ...hits.filter(hit => !shown.has(fileSearchHitKeyOf(hit)))];
};

const PICTURE_FAMILIES: readonly FileFamily[] = ['IMAGE', 'VECTOR'];

/** Whether a file is a picture (a picture hit shows the picture, the grid holds pictures). */
export const isFileSearchPicture = (file: Pick<FileView, 'family'>): boolean => PICTURE_FAMILIES.includes(file.family);

/** The list switches to the grid by itself when most hits (more than half, at least 3) are pictures. */
export const FILE_SEARCH_GRID_MIN_HITS = 3;
export const isFileSearchGridPreferred = (hits: readonly Pick<FileSearchHitView, 'file'>[]): boolean => {
  if (hits.length < FILE_SEARCH_GRID_MIN_HITS) return false;
  const pictures = hits.filter(hit => isFileSearchPicture(hit.file)).length;
  return pictures * 2 > hits.length;
};

/** A question rather than words: it ends with a question mark and has at least three words. */
export const isFileSearchQuestion = (q: string): boolean => {
  const text = q.trim();
  return text.endsWith('?') && text.split(/\s+/).length >= 3;
};

// ─── Filters and request ────────────────────────────────────────────────────────────────────────────────────────────

/** The four fixed periods of the time filter (plus a chosen one: `custom` with `from` / `to`). */
export const FILE_SEARCH_PERIODS = ['today', 'week', 'month', 'year'] as const;
export type FileSearchPeriod = (typeof FILE_SEARCH_PERIODS)[number];

/** The orders of the result: best first (the default), newest change, name, size. */
export const FILE_SEARCH_SORTS = ['best', 'changed', 'name', 'size'] as const;
export type FileSearchSort = (typeof FILE_SEARCH_SORTS)[number];

const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** The changed range of a period (`YYYY-MM-DD`, both ends inclusive, in local time): today, the last 7 / 30 days, this year. */
export const fileSearchPeriodRangeOf = (period: FileSearchPeriod, today: Date = new Date()): { changedFrom: string; changedTo: string } => {
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (period === 'week') from.setDate(from.getDate() - 6);
  else if (period === 'month') from.setDate(from.getDate() - 29);
  else if (period === 'year') from.setMonth(0, 1);
  return { changedFrom: day(from), changedTo: day(today) };
};

/** The URL values of the search (`FileManager` keeps them with its other keys). */
export interface FileSearchValues {
  q: string;
  /** A `FileSearchPlace`; `''` = where a search starts. */
  place: string;
  /** Comma list of file families (`IMAGE,PDF`). */
  families: string;
  /** A `FileSearchPeriod`, `custom` (then `from` / `to`) or `''`. */
  period: string;
  from: string;
  to: string;
  /** A `FileSearchSort`; `''` = best first. */
  sort: string;
  /** `'1'`: the weaker hits below the cut are shown too. */
  weaker: string;
}

export const EMPTY_FILE_SEARCH_VALUES: FileSearchValues = { q: '', place: '', families: '', period: '', from: '', to: '', sort: '', weaker: '' };

/** What the search asks the host's hook for. */
export interface FileSearchRequest {
  q: string;
  /** The place of the list (the other places are asked for their counts by the host, as it can). */
  place: FileSearchPlace;
  /** Every offered place, narrowest first. */
  places: readonly FileSearchPlace[];
  /** The open area (folder and area places). */
  areaKey: FileAreaKey | null;
  /** The open folder (`folder` place); `null` = the area's root. */
  folderId: string | number | null;
  families: readonly FileFamily[];
  /** `YYYY-MM-DD`, both ends inclusive. */
  changedFrom?: string;
  changedTo?: string;
  sort: FileSearchSort;
  /** Answer the hits below the quality cut too (`includeBelowCut`). */
  includeBelowCut: boolean;
  /**
   * Recognised filters the reader took back (`filterName:value`): their words search as text again. Needs a service
   * that honours it; the host passes it on where it can.
   */
  declinedRecognizedFilters: readonly string[];
  /**
   * Search the words exactly as typed (the reader chose "Search for X instead" after a correction): no spelling
   * correction. Absent / false: the host may correct.
   */
  literalQuery?: boolean;
}

const FAMILY_SET: ReadonlySet<string> = new Set(FILE_FAMILIES);

/** The families of the URL value (unknown ones dropped, each once). */
export const fileSearchFamiliesOf = (value: string): FileFamily[] => [...new Set(value.split(',').map(part => part.trim()).filter(part => FAMILY_SET.has(part)))] as FileFamily[];

export interface FileSearchRequestContext {
  places: readonly FileSearchPlace[];
  areaKey: FileAreaKey | null;
  folderId: string | number | null;
  declinedRecognizedFilters?: readonly string[];
  /** The reader asked for the words as typed (`FileSearchRequest.literalQuery`). */
  literalQuery?: boolean;
  today?: Date;
}

/** The request of the URL values; `null` without words or a filter (nothing is searched, the start panel shows). */
export const fileSearchRequestOf = (values: FileSearchValues, context: FileSearchRequestContext): FileSearchRequest | null => {
  const places = context.places.length > 0 ? context.places : (['area'] as const);
  const place = (places as readonly string[]).includes(values.place) ? (values.place as FileSearchPlace) : places[0]!;
  const families = fileSearchFamiliesOf(values.families);
  const range =
    values.period === 'custom'
      ? { ...(values.from ? { changedFrom: values.from } : {}), ...(values.to ? { changedTo: values.to } : {}) }
      : (FILE_SEARCH_PERIODS as readonly string[]).includes(values.period)
        ? fileSearchPeriodRangeOf(values.period as FileSearchPeriod, context.today)
        : {};
  const q = values.q.trim();
  if (q === '' && families.length === 0 && Object.keys(range).length === 0) return null;
  return {
    q,
    place,
    places,
    areaKey: context.areaKey,
    folderId: place === 'folder' ? context.folderId : null,
    families,
    ...range,
    sort: (FILE_SEARCH_SORTS as readonly string[]).includes(values.sort) ? (values.sort as FileSearchSort) : 'best',
    includeBelowCut: values.weaker === '1',
    declinedRecognizedFilters: context.declinedRecognizedFilters ?? [],
    ...(context.literalQuery ? { literalQuery: true } : {}),
  };
};

/**
 * The URL patch of a change of the search values: with words, the place is always written (`sscope`), the first
 * offered place where none is set yet, so that a reload searches the same place.
 */
export const fileSearchValuesPatchOf = (patch: Partial<FileSearchValues>, current: FileSearchValues, places: readonly FileSearchPlace[]): Partial<FileSearchValues> => {
  const q = patch.q ?? current.q;
  const place = patch.place ?? current.place;
  if (q.trim() === '' || place !== '') return patch;
  return { ...patch, place: places[0] ?? 'area' };
};

/** The words without a recognised part (`report *.pdf` without `*.pdf` → `report`), case ignored, spaces tidied. */
export const fileSearchWordsWithout = (q: string, queryText: string): string => {
  const part = queryText.trim();
  if (part === '') return q;
  const at = q.toLowerCase().indexOf(part.toLowerCase());
  if (at < 0) return q;
  return `${q.slice(0, at)} ${q.slice(at + part.length)}`.replace(/\s+/g, ' ').trim();
};

/**
 * A recognised filter taken into the search's own filters: its words leave the field, the type or the changed range
 * becomes a filter (`kinds` / `families` → the type, `changedSince` / `changedUntil` → a chosen period). `null` for a
 * filter the manager has no filter for (it stays a chip on the words).
 */
export const fileSearchRecognizedFilterPatchOf = (
  filter: { filterName: string; value: string; queryText: string },
  values: FileSearchValues
): Partial<FileSearchValues> | null => {
  const q = fileSearchWordsWithout(values.q, filter.queryText);
  if (filter.filterName === 'kinds' || filter.filterName === 'families' || filter.filterName === 'family') {
    const added = fileSearchFamiliesOf(filter.value.toUpperCase());
    if (added.length === 0) return null;
    return { q, families: [...new Set([...fileSearchFamiliesOf(values.families), ...added])].join(',') };
  }
  const day = /^\d{4}-\d{2}-\d{2}/.exec(filter.value)?.[0];
  if (!day) return null;
  if (filter.filterName === 'changedSince') return { q, period: 'custom', from: day, ...(values.period === 'custom' ? {} : { to: '' }) };
  if (filter.filterName === 'changedUntil') return { q, period: 'custom', to: day, ...(values.period === 'custom' ? {} : { from: '' }) };
  return null;
};

/** The values back with a taken-in filter's words (the chip's ✕): the words return, the filter it set goes. */
export const fileSearchRecognizedFilterUndoOf = (
  filter: { filterName: string; value: string; queryText: string },
  values: FileSearchValues
): Partial<FileSearchValues> => {
  const q = values.q.trim() === '' ? filter.queryText : `${values.q.trim()} ${filter.queryText}`;
  if (filter.filterName === 'kinds' || filter.filterName === 'families' || filter.filterName === 'family') {
    const removed = new Set<string>(fileSearchFamiliesOf(filter.value.toUpperCase()));
    return { q, families: fileSearchFamiliesOf(values.families).filter(family => !removed.has(family)).join(',') };
  }
  if (filter.filterName === 'changedSince') return { q, ...(values.to === '' ? { period: '', from: '' } : { from: '' }) };
  if (filter.filterName === 'changedUntil') return { q, ...(values.from === '' ? { period: '', to: '' } : { to: '' }) };
  return { q };
};

// ─── What the host answers ──────────────────────────────────────────────────────────────────────────────────────────

/** A filter the service recognised in the words (`pdf` → type PDF, `last week` → changed since). */
export interface FileSearchRecognizedFilterView {
  /** The request parameter it stands for (`kinds`, `changedSince`, …). */
  filterName: string;
  value: string;
  /** The words it was recognised in. */
  queryText: string;
  /** The chip's text (already translated); default `queryText`. */
  label?: string | null;
}

/** Files of a place the content search cannot read yet (they are found by their name only). */
export interface FileSearchUnreadableView {
  total: number;
  /** Scanned PDFs without text. */
  scannedPdfs?: number | null;
  /** Pictures without a description. */
  picturesWithoutDescription?: number | null;
}

export type FileSearchPlaceStatus = 'searching' | 'done' | 'error' | 'unavailable';

/** One place's answer. Every field past `status` and `hits` is optional: null hides its counter, chip or line. */
export interface FileSearchPlaceResult {
  status: FileSearchPlaceStatus;
  /** `names`: the name hits are in, content and meaning are still coming (drawn with a progress line). */
  phase?: 'names' | 'complete' | null;
  /** Best first (the service's order); hits below the cut after the others. */
  hits: readonly FileSearchHitView[];
  /** Hits above the cut in this place (the tab's counter); null = unknown (no counter). */
  count?: number | null;
  /** `count` is a floor (`40+`): the host stopped counting there. */
  countIsAtLeast?: boolean | null;
  /** Hits below the quality cut ("N weaker hits hidden"). */
  belowCutCount?: number | null;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  /** A suggestion for a typo ("Did you mean …"). */
  didYouMean?: string | null;
  recognizedFilters?: readonly FileSearchRecognizedFilterView[] | null;
  /** Hits per family (the type filter's counters). */
  familyCounts?: Partial<Record<FileFamily, number>> | null;
  /** Hits per period (the time filter's counters). */
  periodCounts?: Partial<Record<FileSearchPeriod, number>> | null;
  unreadable?: FileSearchUnreadableView | null;
  /** Why the place answered nothing or only in part (`error`, `unavailable`, a drive that failed). */
  note?: string | null;
  /** Ask the place again (a failed drive). */
  onRetry?: () => void;
  /** Seconds the answer took (the summary line); null = not shown. */
  durationMs?: number | null;
  /**
   * The words were corrected: the hits are those of this query ("Showing results for X · Search for Y instead"; the
   * second part asks again with `literalQuery`).
   */
  correctedQuery?: string | null;
  /** The words as typed found nothing (with `correctedQuery`). */
  originalQueryHadNoHits?: boolean | null;
  /** Only meaning hits too close together to tell a match from noise: a quiet note above the list. */
  isMeaningUncertain?: boolean | null;
  /**
   * How the hits are ordered: `MODIFIED` (an answer without words: the files of the filters, newest change first; no
   * reason marks, the heading "Newest first"); null / absent: best first.
   */
  orderedBy?: 'MODIFIED' | string | null;
  /**
   * The raw failure (a server's message) of an `error` place: never shown as the text, only behind "Details" when
   * `FileSearchOptions.showErrorDetails` is set (an admin screen).
   */
  /** The best meaning similarity of the answer, and the fifth's (0–1): carried for hosts and diagnostics, not shown. */
  bestMeaningSimilarity?: number | null;
  meaningSimilarityAtRank5?: number | null;
  errorDetail?: string | null;
}

/** What the host's search hook answers: the places it asked, by place. */
export interface FileSearchState {
  places: Partial<Record<FileSearchPlace, FileSearchPlaceResult>>;
}

// ─── Kept in the browser: recent searches, recently opened ──────────────────────────────────────────────────────────

/** A recent search (local storage). */
export interface FileSearchRecentEntry {
  q: string;
  place: FileSearchPlace;
  /** The hits it had; null = unknown. */
  count: number | null;
}

/** A recently opened hit (local storage): enough to open it again and draw its icon, no URL (they expire). */
export interface FileSearchOpenedEntry {
  areaKey: FileAreaKey;
  fileId: string | number;
  name: string;
  family: FileFamily;
  extension: string;
  folderParam: string;
}

export const FILE_SEARCH_RECENT_MAX = 6;
export const FILE_SEARCH_OPENED_MAX = 8;
const MAX_TEXT = 300;

/** The list with `entry` first (an older entry of the same words is replaced), at most `max`. */
export const addFileSearchRecent = (list: readonly FileSearchRecentEntry[], entry: FileSearchRecentEntry, max = FILE_SEARCH_RECENT_MAX): FileSearchRecentEntry[] => {
  const q = entry.q.trim().slice(0, MAX_TEXT);
  if (q === '') return [...list];
  const same = q.toLowerCase();
  return [{ ...entry, q }, ...list.filter(item => item.q.toLowerCase() !== same)].slice(0, max);
};

/** The list with `entry` first (the same file once), at most `max`. */
export const addFileSearchOpened = (list: readonly FileSearchOpenedEntry[], entry: FileSearchOpenedEntry, max = FILE_SEARCH_OPENED_MAX): FileSearchOpenedEntry[] => {
  const key = `${String(entry.areaKey)}:${String(entry.fileId)}`;
  return [entry, ...list.filter(item => `${String(item.areaKey)}:${String(item.fileId)}` !== key)].slice(0, max);
};

/** The storage a list is kept in (`window.localStorage`); a throwing or missing storage keeps nothing. */
export interface FileSearchStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const isKey = (value: unknown): value is string | number => typeof value === 'string' || typeof value === 'number';

const readJsonList = (storage: FileSearchStorage | null | undefined, key: string): unknown[] => {
  if (!storage) return [];
  try {
    const parsed: unknown = JSON.parse(storage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/** The recent searches kept under `key` (entries of another shape are dropped). */
export const readFileSearchRecents = (storage: FileSearchStorage | null | undefined, key: string): FileSearchRecentEntry[] =>
  readJsonList(storage, key)
    .flatMap(item => {
      const entry = item as Partial<FileSearchRecentEntry> | null;
      if (!entry || typeof entry.q !== 'string' || entry.q.trim() === '' || !(FILE_SEARCH_PLACES as readonly unknown[]).includes(entry.place)) return [];
      return [{ q: entry.q.slice(0, MAX_TEXT), place: entry.place as FileSearchPlace, count: typeof entry.count === 'number' ? entry.count : null }];
    })
    .slice(0, FILE_SEARCH_RECENT_MAX);

/** The recently opened hits kept under `key` (entries of another shape are dropped). */
export const readFileSearchOpened = (storage: FileSearchStorage | null | undefined, key: string): FileSearchOpenedEntry[] =>
  readJsonList(storage, key)
    .flatMap(item => {
      const entry = item as Partial<FileSearchOpenedEntry> | null;
      if (!entry || !isKey(entry.areaKey) || !isKey(entry.fileId) || typeof entry.name !== 'string' || !FAMILY_SET.has(String(entry.family))) return [];
      return [
        {
          areaKey: entry.areaKey,
          fileId: entry.fileId,
          name: entry.name.slice(0, MAX_TEXT),
          family: entry.family as FileFamily,
          extension: typeof entry.extension === 'string' ? entry.extension.slice(0, 20) : '',
          folderParam: typeof entry.folderParam === 'string' && entry.folderParam.startsWith('/') ? entry.folderParam.slice(0, 2000) : '/',
        },
      ];
    })
    .slice(0, FILE_SEARCH_OPENED_MAX);

/** Keeps a list under `key`; a full or blocked storage keeps nothing and throws nothing. */
export const writeFileSearchList = (storage: FileSearchStorage | null | undefined, key: string, list: readonly unknown[]): void => {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(list));
  } catch {
    // private mode, quota: the list is a convenience
  }
};

// ─── Keys ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** What a key does in the search field or the list. */
export type FileSearchKeyAction = 'next' | 'previous' | 'left' | 'right' | 'first' | 'last' | 'open' | 'folder' | 'clear' | 'widen';

export interface FileSearchKeyEvent {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

/**
 * The action of a key in the search: ↑ ↓ move (← → too in the grid, not in the field), Enter opens the preview,
 * ⌘/Ctrl+Enter shows the file in its folder, Esc clears, Tab widens the place (from the field, with words, while a
 * wider place exists). Home / End jump in the list only. `null`: the key is not the search's.
 */
export const fileSearchKeyActionOf = (
  event: FileSearchKeyEvent,
  where: { inField: boolean; isGrid: boolean; canWiden: boolean }
): FileSearchKeyAction | null => {
  const mod = event.metaKey === true || event.ctrlKey === true;
  if (event.altKey) return null;
  switch (event.key) {
    case 'ArrowDown':
      return 'next';
    case 'ArrowUp':
      return 'previous';
    case 'ArrowLeft':
      return where.isGrid && !where.inField ? 'left' : null;
    case 'ArrowRight':
      return where.isGrid && !where.inField ? 'right' : null;
    case 'Home':
      return where.inField ? null : 'first';
    case 'End':
      return where.inField ? null : 'last';
    case 'Enter':
      return mod ? 'folder' : event.shiftKey ? null : 'open';
    case ' ':
      return where.inField || mod ? null : 'open';
    case 'Escape':
      return 'clear';
    case 'Tab':
      return where.inField && where.canWiden && !event.shiftKey && !mod ? 'widen' : null;
    default:
      return null;
  }
};

/** Whether a key opens the search from anywhere on the page: `/` or ⌘/Ctrl+K. */
export const isFileSearchOpenKey = (event: FileSearchKeyEvent): boolean =>
  (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) || ((event.key === 'k' || event.key === 'K') && (event.metaKey === true || event.ctrlKey === true) && !event.altKey);

/** The next active index for a move (`-1` = none active); `columns` is the grid's row length (1 in the list). */
export const moveFileSearchActive = (index: number, action: FileSearchKeyAction, count: number, columns = 1): number => {
  if (count === 0) return -1;
  const step = Math.max(1, columns);
  switch (action) {
    case 'next':
      return index < 0 ? 0 : Math.min(count - 1, index + step);
    case 'previous':
      return index < 0 ? 0 : index - step < 0 ? (step > 1 ? index : -1) : index - step;
    case 'right':
      return index < 0 ? 0 : Math.min(count - 1, index + 1);
    case 'left':
      return index <= 0 ? 0 : index - 1;
    case 'first':
      return 0;
    case 'last':
      return count - 1;
    default:
      return index;
  }
};
