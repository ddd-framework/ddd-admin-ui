// Where a preview opens (`FileViewerProps.openAt`): a page of a PDF (a slide of a presentation's PDF rendition), a line
// of a text. Pure helpers; the DOM part scrolls the preview's own scroll box, never the page around it.
import type { FileSearchLocation } from '../search-hit/searchHitModel.ts';

/** Where a file opens: the location of a search hit (`fileSearchLocationOf`); `null` = at the start. */
export type FilePreviewLocation = FileSearchLocation;

/**
 * The 1-based PDF page a location opens at: a page, or a slide (a presentation is shown as its PDF rendition, one slide
 * per page). A sheet (the rendition's pages do not follow the sheets) and a line open at the start: null.
 */
export const pdfPageOfLocation = (location: FilePreviewLocation | null | undefined): number | null =>
  location && (location.kind === 'page' || location.kind === 'slide') && Number.isSafeInteger(location.number) && location.number > 0
    ? location.number
    : null;

/** The 1-based line a location opens a text at; null for any other location. */
export const textLineOfLocation = (location: FilePreviewLocation | null | undefined): number | null =>
  location && location.kind === 'line' && Number.isSafeInteger(location.number) && location.number > 0 ? location.number : null;

/**
 * How many pages the PDF preview shows at first so that `initialPage` is among them: whole steps of `pageStep`, never
 * more than the document has; `pageStep` without a page to open.
 */
export const initiallyShownPdfPages = (initialPage: number | null, pageStep: number, pageCount: number): number => {
  if (initialPage === null || pageCount <= 0) return pageStep;
  const page = Math.min(initialPage, pageCount);
  return Math.max(pageStep, Math.ceil(page / pageStep) * pageStep);
};

/** The index in `text` where 1-based line `line` starts; null when the text has fewer lines. */
export const textOffsetOfLine = (text: string, line: number): number | null => {
  if (line <= 1) return 0;
  let offset = 0;
  for (let current = 1; current < line; current += 1) {
    const newline = text.indexOf('\n', offset);
    if (newline < 0) return null;
    offset = newline + 1;
  }
  return offset;
};

/** The nearest ancestor (or the element itself) that scrolls vertically; null when none does. */
const scrollBoxOf = (element: HTMLElement): HTMLElement | null => {
  for (let current: HTMLElement | null = element; current !== null; current = current.parentElement) {
    const overflowY = getComputedStyle(current).overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && current.scrollHeight > current.clientHeight) return current;
  }
  return null;
};

/** Scrolls the scroll box around `element` so that `top` (a viewport y of a point in it) is at the box's top. */
const scrollBoxTo = (scrollBox: HTMLElement, top: number): void => {
  scrollBox.scrollTop += top - scrollBox.getBoundingClientRect().top;
};

/** Brings `target` to the top of the scroll box around it (only that box moves, never the page). */
export const scrollPreviewToElement = (target: HTMLElement): void => {
  const scrollBox = scrollBoxOf(target.parentElement ?? target);
  if (scrollBox !== null) scrollBoxTo(scrollBox, target.getBoundingClientRect().top);
};

/**
 * Brings the start of 1-based line `line` of the text inside `container` (its text nodes, plain or highlighted) to the
 * top of `container`'s scroll box. Nothing happens for a line the text does not have.
 */
export const scrollPreviewToLine = (container: HTMLElement, line: number): void => {
  const text = container.textContent ?? '';
  const offset = textOffsetOfLine(text, line);
  if (offset === null) return;
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let passed = 0;
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const length = node.textContent?.length ?? 0;
    if (offset <= passed + length) {
      const range = document.createRange();
      range.setStart(node, Math.min(offset - passed, length));
      range.collapse(true);
      const scrollBox = scrollBoxOf(container);
      const rect = range.getClientRects()[0] ?? range.getBoundingClientRect();
      if (scrollBox !== null) scrollBoxTo(scrollBox, rect.top - Number.parseFloat(getComputedStyle(container).paddingTop || '0'));
      return;
    }
    passed += length;
  }
};
