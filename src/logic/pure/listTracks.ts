/**
 * Column tracks and pins of a list table, as pure functions: the table measures its visible width after hydration and
 * applies what these return. Nothing here reads the DOM.
 */

/**
 * Width of a column track: a share of the free width (`'1fr'`, `'2fr'`), a fixed length (`'120px'`) or `'content'`
 * (as wide as its widest cell, e.g. a row's action buttons: CSS `max-content`, measured after hydration).
 */
export type ListColumnWidth = `${number}fr` | `${number}px` | 'content';

/** Edge a column stays at while the table scrolls sideways. */
export type ListColumnPin = 'start' | 'end';

/** Horizontal alignment of a column's header and cells. */
export type ListColumnAlign = 'start' | 'center' | 'end';

/** Lower bound (px) of a share column without its own `minWidth`. */
export const LIST_COLUMN_MIN_WIDTH = 120;

/** A start pin is honoured only while the pinned columns together take less than this share of the visible width. */
export const LIST_PIN_MAX_VISIBLE_SHARE = 1 / 3;

/**
 * A start pin is honoured only while the table overflows its visible width by at least this much (px): a sliver of
 * sideways scroll is not worth a column that never moves.
 */
export const LIST_PIN_MIN_OVERFLOW = 120;

/** One track as the table declares it. */
export interface ListTrack {
  /** `'<n>fr'` or `'<n>px'`; absent (or anything else) is `'1fr'`. */
  width?: string;
  /** Lower bound in px of a share track (default `LIST_COLUMN_MIN_WIDTH`); a fixed track keeps its length. */
  minWidth?: number;
  /** The measured width (px) of a `'content'` track; unknown counts as 0. */
  contentWidth?: number;
}

type ParsedTrack =
  | { kind: 'fixed'; length: number }
  | { kind: 'content'; length: number }
  | { kind: 'share'; factor: number; minimum: number };

/** A `'content'` track: sized by its widest cell. */
export const isContentTrack = (track: ListTrack): boolean => track.width?.trim() === 'content';

const FIXED = /^(\d+(?:\.\d+)?|\.\d+)px$/;
const SHARE = /^(\d+(?:\.\d+)?|\.\d+)fr$/;

const parseTrack = ({ width, minWidth, contentWidth }: ListTrack): ParsedTrack => {
  if (width?.trim() === 'content') return { kind: 'content', length: Math.max(0, contentWidth ?? 0) };
  const fixed = width ? FIXED.exec(width.trim()) : null;
  if (fixed) return { kind: 'fixed', length: Number(fixed[1]) };
  const share = width ? SHARE.exec(width.trim()) : null;
  const factor = share ? Number(share[1]) : 1;
  return {
    kind: 'share',
    factor: factor > 0 ? factor : 1,
    minimum: Math.max(0, minWidth ?? LIST_COLUMN_MIN_WIDTH),
  };
};

/** Does the table opt into tracks? As soon as one column declares a `width`. */
export const hasListTracks = (tracks: readonly ListTrack[]): boolean => tracks.some(track => track.width !== undefined);

/** The narrowest the table can be: fixed lengths plus the minimum of every share track (px). */
export const minimumListWidth = (tracks: readonly ListTrack[]): number =>
  tracks.reduce((sum, track) => {
    const parsed = parseTrack(track);
    return sum + (parsed.kind === 'share' ? parsed.minimum : parsed.length);
  }, 0);

/**
 * The CSS `grid-template-columns` of the tracks, before the visible width is known (server render, hydration): fixed
 * lengths and `minmax(<minimum>px, <n>fr)`. CSS resolves it to the same widths as `computeListTracks`.
 */
export const listTrackTemplate = (tracks: readonly ListTrack[]): string =>
  tracks
    .map(track => {
      const parsed = parseTrack(track);
      if (parsed.kind === 'content') return 'max-content';
      return parsed.kind === 'fixed' ? `${parsed.length}px` : `minmax(${parsed.minimum}px, ${parsed.factor}fr)`;
    })
    .join(' ');

/** Track widths for one visible width. */
export interface ListTrackLayout {
  /** px per track, in track order. */
  widths: number[];
  /** Sum of the widths: the table's width, larger than the visible width when it overflows. */
  scrollWidth: number;
  /** `scrollWidth` exceeds the visible width: the table scrolls sideways inside its card. */
  overflows: boolean;
}

/**
 * Divides `availableWidth` (the visible width of the table, px) among the tracks. Fixed tracks keep their length. Share
 * tracks divide what is left by their factors; a track whose share falls below its minimum is held at the minimum and
 * the rest is divided again among the others (the CSS `fr` rule). When the minimums do not fit, every share track sits
 * at its minimum and the table overflows. Widths are whole pixels; rounding goes to the last free share track, so a
 * table that fits fills the width exactly.
 */
export const computeListTracks = (tracks: readonly ListTrack[], availableWidth: number): ListTrackLayout => {
  const available = Math.max(0, Math.floor(availableWidth));
  const parsed = tracks.map(parseTrack);
  const widths = parsed.map(track => (track.kind === 'share' ? track.minimum : track.length));
  const fixedTotal = parsed.reduce((sum, track) => sum + (track.kind === 'share' ? 0 : track.length), 0);

  let free = available - fixedTotal;
  let open = parsed.flatMap((track, index) => (track.kind === 'share' ? [index] : []));
  while (open.length > 0) {
    const factors = open.reduce((sum, index) => sum + (parsed[index] as { factor: number }).factor, 0);
    const unit = free / factors;
    const held = open.filter(index => {
      const track = parsed[index] as { factor: number; minimum: number };
      return track.factor * unit < track.minimum;
    });
    if (held.length === 0) {
      let assigned = 0;
      for (const index of open) {
        const width = Math.floor((parsed[index] as { factor: number }).factor * unit);
        widths[index] = width;
        assigned += width;
      }
      const last = open[open.length - 1] as number;
      widths[last] = (widths[last] as number) + (free - assigned);
      break;
    }
    for (const index of held) free -= (parsed[index] as { minimum: number }).minimum;
    open = open.filter(index => !held.includes(index));
  }

  const scrollWidth = widths.reduce((sum, width) => sum + width, 0);
  return { widths, scrollWidth, overflows: scrollWidth > available };
};

/**
 * The `grid-template-columns` of a computed layout: px per track, `max-content` for a `'content'` track (its cells
 * keep sizing it, so wider content after a new page of rows widens it until the next measurement).
 */
export const listTrackLayoutTemplate = (tracks: readonly ListTrack[], widths: readonly number[]): string =>
  tracks.map((track, index) => (isContentTrack(track) ? 'max-content' : `${widths[index] ?? 0}px`)).join(' ');

/** The `grid-template-columns` of the two tables of a page-sticky header (`stickyHeader="page"`). */
export interface ListSplitHeaderTemplates {
  header: string;
  body: string;
}

/**
 * The templates of a table whose header sits in a table of its own (`stickyHeader="page"`): `max-content` would size a
 * `'content'` track by each table's own cells (an actions column: 40 px for its screen-reader label in the header,
 * 72 px for its buttons in the body). The body's content track is at least as wide as the header's content
 * (`minmax(<headerContentWidths[i]>px, max-content)`) and the header takes the body's measured width (`widths[i]`, px),
 * so both tables share one width. Other tracks are `widths[i]` px in both.
 */
export const listSplitHeaderTrackTemplates = (
  tracks: readonly ListTrack[],
  widths: readonly number[],
  headerContentWidths: readonly number[]
): ListSplitHeaderTemplates => ({
  header: tracks.map((_track, index) => `${widths[index] ?? 0}px`).join(' '),
  body: tracks
    .map((track, index) =>
      isContentTrack(track) ? `minmax(${Math.ceil(Math.max(0, headerContentWidths[index] ?? 0))}px, max-content)` : `${widths[index] ?? 0}px`
    )
    .join(' '),
});

/** One column as the pin layout sees it. */
export interface ListPinRequest {
  pin?: ListColumnPin;
  /** Pinned at the start whatever the guard says (the selection and row index columns). */
  always?: boolean;
}

/** Where a pinned column sticks: its edge and the distance (px) from that edge of the scroll area. */
export interface ListPinPlacement {
  side: ListColumnPin;
  offset: number;
  /** The innermost pinned column of its side: it draws the separating edge while content scrolls under it. */
  edge: boolean;
}

/** The measured or computed sizes the pin layout works from; `null` while unknown (before hydration). */
export interface ListPinMeasure {
  /** px per column, `null` for a column whose width is not known yet. */
  widths: readonly (number | null)[];
  visibleWidth: number | null;
  scrollWidth: number | null;
}

/**
 * The pin guard: requested start pins hold only while the table overflows by at least `LIST_PIN_MIN_OVERFLOW` and all
 * pinned columns (start, end and the always-pinned ones) take less than a third of the visible width. Otherwise the
 * columns that asked for a start pin scroll like the others.
 */
export const shouldHonourStartPins = (visibleWidth: number | null, scrollWidth: number | null, pinnedWidth: number | null): boolean => {
  if (visibleWidth === null || scrollWidth === null || pinnedWidth === null || visibleWidth <= 0) return false;
  if (scrollWidth - visibleWidth < LIST_PIN_MIN_OVERFLOW) return false;
  return pinnedWidth < visibleWidth * LIST_PIN_MAX_VISIBLE_SHARE;
};

/** The pin layout of a table: a placement per column (`null` = scrolls) and whether the start pins are honoured. */
export interface ListPinLayout {
  placements: (ListPinPlacement | null)[];
  startPinsHonoured: boolean;
}

/**
 * Places the pinned columns. Always-pinned columns and (when the guard allows) start pins stick at the start, each
 * offset by the pinned columns before it; end pins always stick at the end, offset by the end pins after them. A column
 * whose offset depends on a width not known yet is not placed (before hydration only fixed widths are known).
 */
export const resolveListPins = (columns: readonly ListPinRequest[], measure: ListPinMeasure): ListPinLayout => {
  const widthAt = (index: number): number | null => measure.widths[index] ?? null;
  const pinnedIndexes = columns.flatMap((column, index) => (column.always || column.pin ? [index] : []));
  const requestsStart = columns.some(column => !column.always && column.pin === 'start');
  let pinnedWidth: number | null = 0;
  for (const index of pinnedIndexes) {
    const width = widthAt(index);
    pinnedWidth = pinnedWidth === null || width === null ? null : pinnedWidth + width;
  }
  const startPinsHonoured = requestsStart && shouldHonourStartPins(measure.visibleWidth, measure.scrollWidth, pinnedWidth);

  const placements: (ListPinPlacement | null)[] = columns.map(() => null);
  let startOffset: number | null = 0;
  let lastStart = -1;
  columns.forEach((column, index) => {
    if (!(column.always || (column.pin === 'start' && startPinsHonoured)) || startOffset === null) return;
    placements[index] = { side: 'start', offset: startOffset, edge: false };
    lastStart = index;
    const width = widthAt(index);
    startOffset = width === null ? null : startOffset + width;
  });
  let endOffset: number | null = 0;
  let firstEnd = -1;
  for (let index = columns.length - 1; index >= 0; index -= 1) {
    const column = columns[index] as ListPinRequest;
    if (column.always || column.pin !== 'end' || endOffset === null) continue;
    placements[index] = { side: 'end', offset: endOffset, edge: false };
    firstEnd = index;
    const width = widthAt(index);
    endOffset = width === null ? null : endOffset + width;
  }
  if (lastStart !== -1) (placements[lastStart] as ListPinPlacement).edge = true;
  if (firstEnd !== -1) (placements[firstEnd] as ListPinPlacement).edge = true;
  return { placements, startPinsHonoured };
};

/** The inline padding (px) of a list table's cells: `inner` on every side, `edge` at the card's left and right edge. */
export interface ListCellPadding {
  inner: number;
  edge: number;
}

/** The default cell padding: 16 px, 24 px at the card edge. */
export const LIST_CELL_PADDING: ListCellPadding = { inner: 16, edge: 24 };

/**
 * The cell padding a table's `cellPaddingX` asks for: a number for every side (the card edge included), `{ inner, edge }`
 * (edge defaults to inner), `null` when unset (the default classes apply). Negative or non-finite values count as 0.
 */
export const resolveListCellPadding = (value: number | { inner: number; edge?: number } | undefined): ListCellPadding | null => {
  if (value === undefined) return null;
  const clean = (length: number | undefined) => (length !== undefined && Number.isFinite(length) && length > 0 ? length : 0);
  if (typeof value === 'number') return { inner: clean(value), edge: clean(value) };
  const inner = clean(value.inner);
  return { inner, edge: value.edge === undefined ? inner : clean(value.edge) };
};

/**
 * The inline padding a content-box track adds at `position` of `count` positions: the edge padding on the first and the
 * last position, the inner padding elsewhere, per side.
 */
export const listCellPaddingAt = (position: number, count: number, padding: ListCellPadding = LIST_CELL_PADDING): number =>
  (position === 0 ? padding.edge : padding.inner) + (position === count - 1 ? padding.edge : padding.inner);

/** Where a sortable header puts its arrow: before the label for `start`, after it for `end`, `auto` by the alignment. */
export type ListSortIconPosition = 'start' | 'end' | 'auto';

/** Whether the sort arrow goes before the label (`auto`: an end-aligned column, so the label shares the numbers' edge). */
export const isSortIconFirst = (position: ListSortIconPosition | undefined, align: ListColumnAlign | undefined): boolean =>
  position === 'start' || ((position === undefined || position === 'auto') && align === 'end');
