import { cn } from '../primitives/cn.ts';
import { type FileKind, type FileKindTone, fileKindOf } from './fileKinds.ts';
import type { FileFamily } from './fileView.ts';

/**
 * The colour of each kind (the host's role colours; the icon fills with `currentColor`): PDF red, Word blue, Excel green,
 * PowerPoint orange — the pattern people know, never a vendor's logo.
 */
const TONE_CLASS: Readonly<Record<FileKindTone, string>> = {
  folder: 'text-brand-emphasis',
  // the status fills (not their darker text roles): the hues people know from these programs
  pdf: 'text-(color:--destructive)',
  word: 'text-(color:--info)',
  excel: 'text-(color:--success)',
  powerpoint: 'text-(color:--warning)',
  image: 'text-primary-emphasis',
  vector: 'text-primary-emphasis',
  video: 'text-brand-ink',
  audio: 'text-brand-ink',
  archive: 'text-muted-foreground',
  text: 'text-muted-foreground',
  code: 'text-foreground',
  font: 'text-foreground',
  other: 'text-muted-foreground',
};

/**
 * The box of each size (the former tile sizes, so layouts keep their rhythm) and the icon inside it. The set's own
 * sizes (board RB DS-17): 16 `xs` (compact list, menus), 20 `row` (list), 26 `corner` (the corner of a tile's preview), 30 `tile` (a folder tile),
 * 40 `head` (heads, dialogs), 56 `preview` (a tile without a preview).
 */
const SIZE_CLASS = {
  /** 16 px: a dense row (the compact list, a menu). */
  xs: { box: 'size-4', icon: 'size-4' },
  /** 20 px: a list row. */
  row: { box: 'size-5', icon: 'size-5' },
  /** 30 px: a folder tile. */
  tile: { box: 'size-[30px]', icon: 'size-[30px]' },
  /** 26 px: the kind in the corner of a tile's preview. */
  corner: { box: 'size-[26px]', icon: 'size-[26px]' },
  /** 40 px: a head or a dialog. */
  head: { box: 'size-10', icon: 'size-10' },
  /** 56 px: a tile without a preview. */
  preview: { box: 'size-14', icon: 'size-14' },
  sm: { box: 'size-8', icon: 'size-7' },
  md: { box: 'size-10', icon: 'size-9' },
  // the card head of the file viewer (48 px)
  title: { box: 'size-12', icon: 'size-11' },
  lg: { box: 'size-16', icon: 'size-14' },
} as const;

/** The page of a document: folded corner top right (24 × 24 grid). */
const PAGE_PATH = 'M6 1.75h8.4L19.25 6.6V21a1.25 1.25 0 0 1-1.25 1.25H6A1.25 1.25 0 0 1 4.75 21V3A1.25 1.25 0 0 1 6 1.75Z';
const FOLD_PATH = 'M14.4 1.75V5.6a1 1 0 0 0 1 1h3.85';

/** The badge's text size by its length (1 – 4 characters on a 20 wide band). */
const badgeFontSize = (badge: string): number => (badge.length <= 1 ? 7.2 : badge.length === 2 ? 6.4 : badge.length === 3 ? 5.4 : 4.4);

const Glyph = ({ kind }: { kind: FileKind }) => {
  if (kind.glyph === 'image') {
    return (
      <g>
        <rect x="7" y="10" width="10" height="8.5" rx="1" fill="currentColor" fillOpacity="0.18" />
        <circle cx="10" cy="12.6" r="1.2" fill="currentColor" />
        <path d="M7.4 18.1l3.2-3.4 2 2 1.6-1.6 2.4 3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    );
  }
  if (kind.glyph === 'video') {
    return (
      <g>
        <rect x="6.75" y="10" width="10.5" height="8" rx="1.2" fill="currentColor" />
        <path d="M10.6 11.9v4.2l3.6-2.1Z" className="fill-card" />
      </g>
    );
  }
  if (kind.glyph === 'audio') {
    return (
      <path
        d="M14.75 9.5v6.3a1.85 1.85 0 1 1-1.2-1.73V11.4l-3.8.95v4.95a1.85 1.85 0 1 1-1.2-1.73V11.4c0-.37.25-.69.6-.78l5.6-1.4Z"
        fill="currentColor"
      />
    );
  }
  if (kind.glyph === 'badge' && kind.badge) {
    return (
      <g>
        <rect x="2" y="11.25" width="20" height="8" rx="1.6" fill="currentColor" />
        <text
          x="12"
          y="15.25"
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={badgeFontSize(kind.badge)}
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="-0.15"
          className="fill-card"
        >
          {kind.badge}
        </text>
      </g>
    );
  }
  // an unknown file: three quiet lines
  return <path d="M8 11.5h8M8 14.5h8M8 17.5h5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />;
};

export interface FileTypeIconProps {
  /** The kind (`fileKindOf`); or give `family` (+ `extension`). */
  kind?: FileKind;
  family?: FileFamily | 'FOLDER';
  /** The extension (without the dot): `pptx` draws PowerPoint, `py` a Python badge. Without it the family decides. */
  extension?: string | null;
  size?: keyof typeof SIZE_CLASS;
  className?: string;
}

/**
 * The icon of a file kind: one set for every view (grid, list, compact list, picker, viewer). A document with a folded
 * corner, tinted in the kind's colour, with a short badge (`PDF`, `W`, `X`, `P`, `MD`, `PY`, `ZIP`) or a picture,
 * video or audio glyph; a folder as a folder. Decorative (`aria-hidden`): the name next to it says what it is.
 */
export const FileTypeIcon = ({ kind, family = 'OTHER', extension, size = 'md', className }: FileTypeIconProps) => {
  const resolved = kind ?? fileKindOf({ family, extension });
  const sizes = SIZE_CLASS[size];
  const boxed = sizes.box !== sizes.icon;
  const svgClass = cn('shrink-0', sizes.icon, TONE_CLASS[resolved.tone], !boxed && className);
  const icon =
    resolved.glyph === 'folder' ? (
      <svg viewBox="0 0 24 24" aria-hidden className={svgClass} data-file-kind={resolved.key}>
        <path d="M2.25 5.75A1.75 1.75 0 0 1 4 4h5.1c.46 0 .9.18 1.23.5L12.1 6.25H20a1.75 1.75 0 0 1 1.75 1.75v10.25A1.75 1.75 0 0 1 20 20H4a1.75 1.75 0 0 1-1.75-1.75Z" fill="currentColor" fillOpacity="0.55" />
        <path d="M2.25 9.25A1.75 1.75 0 0 1 4 7.5h16a1.75 1.75 0 0 1 1.75 1.75v9A1.75 1.75 0 0 1 20 20H4a1.75 1.75 0 0 1-1.75-1.75Z" fill="currentColor" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden className={svgClass} data-file-kind={resolved.key}>
        <path d={PAGE_PATH} className="fill-card" />
        <path d={PAGE_PATH} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" strokeLinejoin="round" />
        <path d={FOLD_PATH} fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" strokeLinejoin="round" />
        <Glyph kind={resolved} />
      </svg>
    );
  if (!boxed) return icon;
  return (
    <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center', sizes.box, className)}>
      {icon}
    </span>
  );
};

/** `bare`: the icon alone at the size the old icon had inside its tile. */
const BARE_SIZE: Readonly<Record<keyof typeof SIZE_CLASS, keyof typeof SIZE_CLASS>> = {
  xs: 'xs',
  row: 'row',
  tile: 'tile',
  corner: 'corner',
  head: 'head',
  preview: 'preview',
  sm: 'xs',
  md: 'row',
  title: 'sm',
  lg: 'sm',
};

export interface FileFamilyIconProps {
  family: FileFamily | 'FOLDER';
  /** The file's extension (without the dot): the icon then names the kind (`pptx` → PowerPoint, `md` → Markdown). */
  extension?: string | null;
  size?: keyof typeof SIZE_CLASS;
  /** Icon only, no box: the icon at the box's size. */
  bare?: boolean;
  className?: string;
}

/**
 * The icon of a file family (or a folder): `FileTypeIcon` of `fileKindOf({ family, extension })`. Pass the extension
 * where it is known, so a Word file and a PDF look like themselves; decorative (the name next to it says what it is).
 */
export const FileFamilyIcon = ({ family, extension, size = 'md', bare = false, className }: FileFamilyIconProps) => (
  <FileTypeIcon family={family} extension={extension} size={bare ? BARE_SIZE[size] : size} className={className} />
);
