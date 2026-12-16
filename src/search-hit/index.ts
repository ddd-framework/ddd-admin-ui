// `@mgamadeus/ddd-admin-ui/search-hit`: one hit of a file search as a list row or a grid tile, with its reason, place
// and marked words. Plain props, no store, no router, no other entry of this package: a chat widget or a canvas can
// draw a drive's search answer the same way the file manager does.
export {
  DEFAULT_FILE_SEARCH_HIT_LABELS,
  FileSearchHitRow,
  FileSearchHitTile,
  FileSearchMarkedText,
  FileSearchMiddleTruncatedText,
  FileSearchPlacePath,
  FileSearchReasonMark,
} from './FileSearchHit.tsx';
export type { FileSearchHitBlockProps, FileSearchHitImageFit, FileSearchHitLabels, FileSearchHitRowProps, FileSearchHitTileProps } from './FileSearchHit.tsx';
export {
  FILE_SEARCH_RANK_CLASSES,
  fileSearchLocationOf,
  fileSearchMiddleTruncatedSegmentsOf,
  fileSearchReasonOf,
  fileSearchTextSegmentsOf,
} from './searchHitModel.ts';
export type {
  FileSearchHitData,
  FileSearchHitTextFields,
  FileSearchLocation,
  FileSearchLocationKind,
  FileSearchPassageView,
  FileSearchRankClass,
  FileSearchReason,
  FileSearchReasonKind,
  FileSearchTextRange,
  FileSearchTextSegment,
} from './searchHitModel.ts';
