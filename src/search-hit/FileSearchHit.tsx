import { FileText, Languages, Sparkles, Tag, Type } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';

import {
  type FileSearchHitData,
  type FileSearchHitTextFields,
  type FileSearchLocation,
  type FileSearchReasonKind,
  type FileSearchTextRange,
  type FileSearchTextSegment,
  fileSearchMiddleTruncatedSegmentsOf,
  fileSearchReasonOf,
  fileSearchTextSegmentsOf,
} from './searchHitModel.ts';

/**
 * The words of the hit blocks, already translated by the host (default English). The location texts get the number
 * (`Page 3`, `Slide 7`).
 */
export interface FileSearchHitLabels {
  name: string;
  content: string;
  meaning: string;
  location: (location: FileSearchLocation) => string;
  /** Found in the description (tags, caption): `In the description`; absent: the English default. */
  description?: string;
  /** Found by a translation of a query word: `via translation: eye`; absent: the English default. */
  translation?: (term: string | null) => string;
}

export const DEFAULT_FILE_SEARCH_HIT_LABELS: Required<FileSearchHitLabels> = {
  name: 'Name',
  content: 'Content',
  meaning: 'Meaning',
  location: location =>
    `${location.kind === 'slide' ? 'Slide' : location.kind === 'sheet' ? 'Sheet' : location.kind === 'line' ? 'Line' : 'Page'} ${location.number}`,
  description: 'In the description',
  translation: term => (term ? `via translation: ${term}` : 'via translation'),
};

const REASON_ICONS: Readonly<Record<FileSearchReasonKind, typeof Type>> = { name: Type, content: FileText, meaning: Sparkles, description: Tag, translation: Languages };

const join = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

/** A text with its marks: literal matches on the highlight surface (yellow), matches by meaning on the brand (turquoise). */
const MarkedSegments = ({ segments }: { segments: readonly FileSearchTextSegment[] }) => (
  <>
    {segments.map((segment, index) =>
      segment.mark === null ? (
        // biome-ignore lint/suspicious/noArrayIndexKey: runs of one text never reorder
        <span key={index}>{segment.text}</span>
      ) : (
        <mark
          // biome-ignore lint/suspicious/noArrayIndexKey: runs of one text never reorder
          key={index}
          data-mark={segment.mark}
          className={join('-mx-0.5 rounded-[4px] px-0.5 font-semibold text-foreground', segment.mark === 'literal' ? 'bg-surface-highlight' : 'bg-brand/30')}
        >
          {segment.text}
        </mark>
      )
    )}
  </>
);

export const FileSearchMarkedText = ({ text, ranges, meaningText }: { text: string; ranges?: readonly FileSearchTextRange[] | null; meaningText?: string | null }) => (
  <MarkedSegments segments={fileSearchTextSegmentsOf(text, ranges, meaningText)} />
);

/**
 * A one-line name cut in the middle: the head ends in an ellipsis, the end (with the extension) stays visible, so names
 * with the same start (`2026-12-13 feel-…`) stay apart. The full name is the `title`.
 */
export const FileSearchMiddleTruncatedText = ({
  text,
  ranges,
  meaningText,
  className,
}: {
  text: string;
  ranges?: readonly FileSearchTextRange[] | null;
  meaningText?: string | null;
  className?: string;
}) => {
  const { head, tail } = fileSearchMiddleTruncatedSegmentsOf(text, ranges, meaningText);
  return (
    <span title={text} className={join('flex min-w-0', className)}>
      {/* the head shrinks first and keeps room for its ellipsis; the end shrinks only after it (near-zero shrink factor)
          and then cuts with an ellipsis too, so a name never runs out of its box */}
      <span className="min-w-[1.25em] truncate">
        <MarkedSegments segments={head} />
      </span>
      {tail.length > 0 && (
        <span className="min-w-0 shrink-[0.001] overflow-hidden text-ellipsis whitespace-pre">
          <MarkedSegments segments={tail} />
        </span>
      )}
    </span>
  );
};

/**
 * The reason mark of a hit: Name · Content (with its page, slide, sheet or line) · Meaning · In the description · via
 * translation: term. Nothing when nothing matched (a filter-only answer).
 */
export const FileSearchReasonMark = ({ hit, labels = DEFAULT_FILE_SEARCH_HIT_LABELS }: { hit: FileSearchHitTextFields; labels?: FileSearchHitLabels }) => {
  const reason = fileSearchReasonOf(hit);
  if (reason === null) return null;
  const Icon = REASON_ICONS[reason.kind];
  const text =
    reason.kind === 'description'
      ? (labels.description ?? DEFAULT_FILE_SEARCH_HIT_LABELS.description)
      : reason.kind === 'translation'
        ? (labels.translation ?? DEFAULT_FILE_SEARCH_HIT_LABELS.translation)(reason.term ?? null)
        : labels[reason.kind];
  return (
    <span
      data-reason={reason.kind}
      className={join(
        'inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold',
        reason.kind === 'name' && 'bg-surface-brand text-surface-brand-foreground',
        (reason.kind === 'content' || reason.kind === 'description' || reason.kind === 'translation') && 'bg-surface-highlight text-surface-highlight-foreground',
        reason.kind === 'meaning' && 'bg-brand/30 text-foreground'
      )}
    >
      <Icon aria-hidden className="size-3" />
      {text}
      {reason.location ? ` · ${labels.location(reason.location)}` : ''}
    </span>
  );
};

/** The place of a hit as a path (`Team › cards › assets`). */
export const FileSearchPlacePath = ({ parts, className }: { parts: readonly string[]; className?: string }) => (
  <span className={join('flex min-w-0 items-center gap-1 truncate', className)}>
    {parts
      .filter(part => part !== '')
      .map((part, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a path's steps never reorder
        <span key={index} className="flex min-w-0 items-center gap-1">
          {index > 0 && (
            <span aria-hidden className="opacity-50">
              ›
            </span>
          )}
          <span className="truncate">{part}</span>
        </span>
      ))}
  </span>
);

/**
 * How a hit tile draws its picture: `contain` (default) the whole picture (or page) centred on the tile's ground,
 * never cut; `cover` fills the 4:3 box and cuts the rest. A row's 52 px square always covers.
 */
export type FileSearchHitImageFit = 'contain' | 'cover';

/**
 * The small picture of a hit: its thumbnail (a non-picture keeps `badge` in the corner), else `icon`. A tile draws it
 * by `fit`; a row's 52 px square covers (a small mark of the file, not the picture to judge).
 */
const HitPicture = ({
  hit,
  icon,
  badge,
  tile,
  picture,
  fit = 'contain',
}: {
  hit: FileSearchHitData;
  icon?: ReactNode;
  badge?: ReactNode;
  tile: boolean;
  picture?: ReactNode;
  fit?: FileSearchHitImageFit;
}) => {
  const box = tile ? 'aspect-[4/3] w-full rounded-[10px]' : 'size-[52px] rounded-xl';
  const imageFit = tile ? fit : 'cover';
  if (hit.thumbnailUrl) {
    return (
      <span data-image-fit={imageFit} className={join('relative flex shrink-0 items-center justify-center overflow-hidden bg-tint', box)}>
        {picture ?? <img src={hit.thumbnailUrl} alt="" loading="lazy" decoding="async" className={join('size-full', imageFit === 'cover' ? 'object-cover' : 'object-contain')} />}
        {!hit.isPicture && badge && <span className="absolute right-0.5 bottom-0.5">{badge}</span>}
      </span>
    );
  }
  return <span className={join('flex shrink-0 items-center justify-center bg-tint', box)}>{icon ?? badge}</span>;
};

/** The props every hit block takes: the hit, its fallback icon, the labels; the rest goes onto the root element. */
export interface FileSearchHitBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  hit: FileSearchHitData;
  /** Drawn without a thumbnail (the host's file icon). */
  icon?: ReactNode;
  /** The kind in the corner of a non-picture thumbnail (a small file icon). */
  badge?: ReactNode;
  labels?: FileSearchHitLabels;
  /** The hit is the chosen one (also `aria-selected` when the host sets `role="option"`). */
  selected?: boolean;
  /**
   * Drawn in the thumbnail's box instead of a plain `<img>` of `hit.thumbnailUrl` (a host's queued, retried picture
   * that shows `icon` while it waits); absent: a lazy `<img>`.
   */
  picture?: ReactNode;
  /** `false`: no reason mark (an answer without words, ordered by date); default `true`. */
  showReason?: boolean;
}

export interface FileSearchHitRowProps extends FileSearchHitBlockProps {
  /** The right column (changed date, size), already formatted. */
  meta?: ReactNode;
}

/**
 * One hit as a list row (boards SU-A1, SU-A2): thumbnail, the name with its marks, the reason with its page / slide /
 * sheet / line and the place as a path, two lines of the passage with yellow (literal) and turquoise (meaning) marks,
 * `meta` on the right. Presentational: no store, no router, no interactive element inside (the host makes the row an
 * option of its listbox, a button or a link).
 */
export const FileSearchHitRow = ({ hit, icon, badge, labels = DEFAULT_FILE_SEARCH_HIT_LABELS, selected, meta, picture, showReason = true, className, ...rest }: FileSearchHitRowProps) => {
  const meaningInName = fileSearchReasonOf(hit)?.kind === 'meaning' ? hit.meaningMatchText : null;
  return (
    <div
      data-slot="file-search-hit"
      data-selected={selected ? '' : undefined}
      className={join(
        'flex items-start gap-3 rounded-2xl p-2.5',
        selected && 'bg-file-selection',
        hit.isBelowCut && 'opacity-80',
        className
      )}
      {...rest}
    >
      <HitPicture hit={hit} icon={icon} badge={badge} tile={false} picture={picture} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] leading-5 font-semibold">
          <FileSearchMarkedText text={hit.name} ranges={hit.nameHighlights} meaningText={meaningInName} />
        </span>
        <span className="mt-0.5 flex min-h-[22px] min-w-0 items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
          {showReason && <FileSearchReasonMark hit={hit} labels={labels} />}
          <FileSearchPlacePath parts={hit.placePath} />
        </span>
        {hit.passage && (
          <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-[18px] text-muted-foreground">
            <FileSearchMarkedText text={hit.passage} ranges={hit.passageHighlights} meaningText={hit.meaningMatchText} />
          </span>
        )}
      </div>
      {meta !== undefined && meta !== null && <span className="hidden shrink-0 pt-0.5 text-right text-[12px] leading-[17px] text-muted-foreground tabular-nums sm:block">{meta}</span>}
    </div>
  );
};

export interface FileSearchHitTileProps extends FileSearchHitBlockProps {
  /** How the picture fills its 4:3 box: `contain` (default) whole, never cut; `cover` fills and cuts. */
  imageFit?: FileSearchHitImageFit;
}

/**
 * One hit as a grid tile (pictures, boards SU-A1, SU-H1): the picture large and whole (`imageFit`), the name with its
 * marks below on one line, cut in the middle so its end stays visible. The same contract as `FileSearchHitRow`.
 */
export const FileSearchHitTile = ({ hit, icon, badge, labels: _labels, selected, picture, showReason: _showReason, imageFit = 'contain', className, ...rest }: FileSearchHitTileProps) => {
  const meaningInName = fileSearchReasonOf(hit)?.kind === 'meaning' ? hit.meaningMatchText : null;
  return (
    <div
      data-slot="file-search-hit-tile"
      data-selected={selected ? '' : undefined}
      className={join('flex min-w-0 flex-col gap-1.5 rounded-2xl p-1.5', selected && 'bg-file-selection ring-2 ring-brand-emphasis', className)}
      {...rest}
    >
      <HitPicture hit={hit} icon={icon} badge={badge} tile picture={picture} fit={imageFit} />
      {/* one line cut in the middle: names with the same start keep their different ends */}
      <FileSearchMiddleTruncatedText text={hit.name} ranges={hit.nameHighlights} meaningText={meaningInName} className="text-[12px] leading-4 font-semibold" />
    </div>
  );
};
