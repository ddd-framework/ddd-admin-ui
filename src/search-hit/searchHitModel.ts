// One hit of a file search as plain data, and what its row shows: the reason (name, content with its page / slide /
// sheet / line, meaning) and the marked runs of its name and passage. No imports: the `./search-hit` entry stands
// alone, so any screen (the file manager, a chat widget, a canvas) can draw a drive's search answer.

/** The rank classes of the drive service, best first (`DriveNodeListItem::RANK_CLASSES` of ddd-clouddrive). */
export const FILE_SEARCH_RANK_CLASSES = ['EXACT_NAME', 'NAME_PREFIX', 'PHRASE', 'ALL_WORDS', 'TRANSLATED_WORDS', 'DESCRIPTION_WORDS', 'MEANING', 'SOME_WORDS'] as const;
export type FileSearchRankClass = (typeof FILE_SEARCH_RANK_CLASSES)[number];

/**
 * Why a hit was found: its name, words of its content, the meaning of the query, words of its description (tags,
 * caption), a translation of a query word (`translatedTerm`).
 */
export type FileSearchReasonKind = 'name' | 'content' | 'meaning' | 'description' | 'translation';

/** The reason of a hit and where in the file it stands. */
export interface FileSearchReason {
  kind: FileSearchReasonKind;
  location: FileSearchLocation | null;
  /** The translated query word (`translation`). */
  term?: string | null;
}

/** Where in a file a passage stands: a page, a slide, a sheet, a line. */
export type FileSearchLocationKind = 'page' | 'slide' | 'sheet' | 'line';
export interface FileSearchLocation {
  kind: FileSearchLocationKind;
  /** 1-based. */
  number: number;
}

/** A marked part of a text in UTF-16 code units (a JavaScript string's indices: `text.slice(start, start + length)`). */
export interface FileSearchTextRange {
  start: number;
  length: number;
}

/** A matched place in a file: the text around it, its marks and where it stands. */
export interface FileSearchPassageView {
  passage: string;
  highlights?: readonly FileSearchTextRange[] | null;
  /** The page, slide or sheet (1-based); what it counts says `pageKind`. */
  page?: number | null;
  /** `PAGE`, `SLIDE` or `SHEET` (default `PAGE`). */
  pageKind?: string | null;
  /** The line (1-based) in a text without pages. */
  line?: number | null;
}

/** The answer fields of a hit that its reason and marks are read from (the drive's search list item, as sent). */
export interface FileSearchHitTextFields {
  /** The service's rank class (`FILE_SEARCH_RANK_CLASSES`); null from a service without ranking. */
  rankClass?: FileSearchRankClass | string | null;
  /** How an older service found the file (`NAME`, `WORDS`, `MEANING`); read when `rankClass` is absent. */
  matchedBy?: string | null;
  /** The marked parts of the name. */
  nameHighlights?: readonly FileSearchTextRange[] | null;
  /** The text around the hit, cut at word boundaries (foreign text: shown as text, never as markup). */
  passage?: string | null;
  passageHighlights?: readonly FileSearchTextRange[] | null;
  page?: number | null;
  pageKind?: string | null;
  line?: number | null;
  /** The sentence of the passage, or the caption word, the meaning matched (marked turquoise). */
  meaningMatchText?: string | null;
  /** The query word as the service translated it (rank class `TRANSLATED_WORDS`: "via translation: eye"). */
  translatedTerm?: string | null;
  /**
   * Which part of the file matched: `PASSAGE` (its text) or `DESCRIPTION` (its description, tags or a picture's machine
   * caption); null for a name hit or from a service that does not say.
   */
  matchedPart?: 'PASSAGE' | 'DESCRIPTION' | string | null;
}

/** One hit as a row or tile draws it: plain props, no store, no router. */
export interface FileSearchHitData extends FileSearchHitTextFields {
  /** The file name. */
  name: string;
  /** Where the file lies, outermost first (`['Team', 'cards', 'assets']`). */
  placePath: readonly string[];
  /** A small picture of the file (the picture, its first page); absent: `icon`. */
  thumbnailUrl?: string | null;
  /** The file is a picture: its thumbnail is the picture itself (no kind badge). */
  isPicture?: boolean;
  /** The hit lies below the service's quality cut (drawn a little weaker). */
  isBelowCut?: boolean;
}

/** The location of a passage (page, slide, sheet or line), `null` without one. */
export const fileSearchLocationOf = (passage: Pick<FileSearchPassageView, 'page' | 'pageKind' | 'line'>): FileSearchLocation | null => {
  if (typeof passage.page === 'number' && passage.page > 0) {
    const kind = passage.pageKind === 'SLIDE' ? 'slide' : passage.pageKind === 'SHEET' ? 'sheet' : 'page';
    return { kind, number: passage.page };
  }
  if (typeof passage.line === 'number' && passage.line > 0) return { kind: 'line', number: passage.line };
  return null;
};

const NAME_RANK_CLASSES: readonly string[] = ['EXACT_NAME', 'NAME_PREFIX'];

/** Why a hit was found and where (the reason mark: Name · Content with page / slide / sheet / line · Meaning). */
export const fileSearchReasonOf = (hit: FileSearchHitTextFields): FileSearchReason | null => {
  const location = hit.passage ? fileSearchLocationOf(hit) : null;
  const rankClass = hit.rankClass ?? null;
  if (rankClass === 'MEANING' || (rankClass === null && hit.matchedBy === 'MEANING')) return { kind: 'meaning', location };
  if (rankClass !== null && NAME_RANK_CLASSES.includes(rankClass)) return { kind: 'name', location: null };
  if (rankClass === 'DESCRIPTION_WORDS') return { kind: 'description', location: null };
  if (rankClass === 'TRANSLATED_WORDS') return { kind: 'translation', location, term: hit.translatedTerm?.trim() || null };
  const nameHolds = (hit.nameHighlights?.length ?? 0) > 0;
  // words: in the content when a passage shows them (or nothing shows them: past the hits that carry a passage), else
  // in the name (a phrase or all words of the name)
  if (rankClass !== null || hit.matchedBy === 'WORDS') {
    return hit.passage || !nameHolds ? { kind: 'content', location } : { kind: 'name', location: null };
  }
  if (hit.matchedBy === 'NAME' || nameHolds) return { kind: 'name', location: null };
  // nothing matched (a filter-only answer): no reason, no badge
  return hit.passage ? { kind: 'content', location } : null;
};

/**
 * The text cut for a one-line name that keeps its end: the head (truncated with an ellipsis) and the last
 * `tailLength` characters (the end with the extension), each with its marks. A short text is all head.
 */
export const fileSearchMiddleTruncatedSegmentsOf = (
  text: string,
  ranges: readonly FileSearchTextRange[] | null | undefined,
  meaningText?: string | null,
  tailLength = 12
): { head: FileSearchTextSegment[]; tail: FileSearchTextSegment[] } => {
  const segments = fileSearchTextSegmentsOf(text, ranges, meaningText);
  if (text.length <= tailLength * 2) return { head: segments, tail: [] };
  const cut = text.length - tailLength;
  const head: FileSearchTextSegment[] = [];
  const tail: FileSearchTextSegment[] = [];
  let at = 0;
  for (const segment of segments) {
    const end = at + segment.text.length;
    if (end <= cut) head.push(segment);
    else if (at >= cut) tail.push(segment);
    else {
      head.push({ text: segment.text.slice(0, cut - at), mark: segment.mark });
      tail.push({ text: segment.text.slice(cut - at), mark: segment.mark });
    }
    at = end;
  }
  return { head, tail };
};

/** A run of a marked text: plain, a literal match (yellow) or a match by meaning (turquoise). */
export interface FileSearchTextSegment {
  text: string;
  mark: 'literal' | 'meaning' | null;
}

/**
 * The runs of `text` with its marks: `ranges` are literal matches (clamped, overlaps merged), `meaningText` (found in
 * the text, case ignored) a match by meaning; a literal mark wins where both meet. Ranges outside the text are dropped.
 */
export const fileSearchTextSegmentsOf = (
  text: string,
  ranges: readonly FileSearchTextRange[] | null | undefined,
  meaningText?: string | null
): FileSearchTextSegment[] => {
  if (text === '') return [];
  const marks: FileSearchTextSegment['mark'][] = new Array(text.length).fill(null);
  const meaning = meaningText?.trim() ?? '';
  if (meaning !== '') {
    const at = text.toLowerCase().indexOf(meaning.toLowerCase());
    if (at >= 0) marks.fill('meaning', at, at + meaning.length);
  }
  for (const range of ranges ?? []) {
    if (!Number.isFinite(range.start) || !Number.isFinite(range.length) || range.length <= 0) continue;
    const start = Math.max(0, Math.floor(range.start));
    const end = Math.min(text.length, Math.floor(range.start + range.length));
    if (start < end) marks.fill('literal', start, end);
  }
  const segments: FileSearchTextSegment[] = [];
  let runStart = 0;
  for (let index = 1; index <= text.length; index++) {
    if (index === text.length || marks[index] !== marks[runStart]) {
      segments.push({ text: text.slice(runStart, index), mark: marks[runStart] ?? null });
      runStart = index;
    }
  }
  return segments;
};
