// The kind of a file as a person reads it (Finder's "Kind" column: "PDF document", "Word document", "PNG image") and
// the look of its icon (colour, document shape, a short badge or a glyph). Pure: no React, no request.
import { m } from '../i18n/store.ts';
import type { FileFamily } from './fileView.ts';

/** The colour of a kind's icon; the icon maps it onto role utilities (`text-destructive`, `text-info`, …). */
export type FileKindTone =
  | 'folder'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'image'
  | 'vector'
  | 'video'
  | 'audio'
  | 'archive'
  | 'text'
  | 'code'
  | 'font'
  | 'other';

/** What the document shape carries: a short badge (`PDF`, `W`), a picture glyph, or nothing (an unknown file). */
export type FileKindGlyph = 'badge' | 'image' | 'video' | 'audio' | 'blank' | 'folder';

/** One kind: the text of the "Kind" column and the look of the icon. */
export interface FileKind {
  /** Stable key (`pdf`, `word`, `image`, `code-py`, …). */
  key: string;
  tone: FileKindTone;
  glyph: FileKindGlyph;
  /** The badge on the document (`PDF`, `W`, `X`, `P`, `MD`, `PY`), at most four characters; `null` for a glyph. */
  badge: string | null;
  /** The kind as a text (an `m()` key; translate it with `replacements`). */
  label: string;
  /** `%format%` of the label (`PNG` in "%format% image"). */
  replacements?: Readonly<Record<string, string>>;
  /** The label's text context; default `file-kind`. */
  context?: string;
}

/** The parts of a file the kind is read from. */
export interface FileKindSource {
  family: FileFamily | 'FOLDER';
  /** Lower or upper case, without the dot; `''` without one. */
  extension?: string | null;
  isFolder?: boolean;
}

const FOLDER_KIND: FileKind = { key: 'folder', tone: 'folder', glyph: 'folder', badge: null, label: m('Folder', { context: 'file-type' }), context: 'file-type' };

/** Kinds named by their extension (the label is fixed, the badge short). */
const KIND_BY_EXTENSION: Readonly<Record<string, Omit<FileKind, 'key'> & { key?: string }>> = {
  pdf: { tone: 'pdf', glyph: 'badge', badge: 'PDF', label: m('PDF document', { context: 'file-kind' }) },
  doc: { key: 'word', tone: 'word', glyph: 'badge', badge: 'W', label: m('Word document', { context: 'file-kind' }) },
  docx: { key: 'word', tone: 'word', glyph: 'badge', badge: 'W', label: m('Word document', { context: 'file-kind' }) },
  docm: { key: 'word', tone: 'word', glyph: 'badge', badge: 'W', label: m('Word document', { context: 'file-kind' }) },
  dotx: { key: 'word', tone: 'word', glyph: 'badge', badge: 'W', label: m('Word template', { context: 'file-kind' }) },
  odt: { tone: 'word', glyph: 'badge', badge: 'ODT', label: m('OpenDocument text', { context: 'file-kind' }) },
  rtf: { tone: 'word', glyph: 'badge', badge: 'RTF', label: m('Rich text document', { context: 'file-kind' }) },
  pages: { tone: 'word', glyph: 'badge', badge: 'PGS', label: m('Pages document', { context: 'file-kind' }) },
  xls: { key: 'excel', tone: 'excel', glyph: 'badge', badge: 'X', label: m('Excel spreadsheet', { context: 'file-kind' }) },
  xlsx: { key: 'excel', tone: 'excel', glyph: 'badge', badge: 'X', label: m('Excel spreadsheet', { context: 'file-kind' }) },
  xlsm: { key: 'excel', tone: 'excel', glyph: 'badge', badge: 'X', label: m('Excel spreadsheet', { context: 'file-kind' }) },
  xltx: { key: 'excel', tone: 'excel', glyph: 'badge', badge: 'X', label: m('Excel template', { context: 'file-kind' }) },
  ods: { tone: 'excel', glyph: 'badge', badge: 'ODS', label: m('OpenDocument spreadsheet', { context: 'file-kind' }) },
  numbers: { tone: 'excel', glyph: 'badge', badge: 'NUM', label: m('Numbers spreadsheet', { context: 'file-kind' }) },
  csv: { tone: 'excel', glyph: 'badge', badge: 'CSV', label: m('CSV table', { context: 'file-kind' }) },
  tsv: { tone: 'excel', glyph: 'badge', badge: 'TSV', label: m('TSV table', { context: 'file-kind' }) },
  ppt: { key: 'powerpoint', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('PowerPoint presentation', { context: 'file-kind' }) },
  pptx: { key: 'powerpoint', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('PowerPoint presentation', { context: 'file-kind' }) },
  pptm: { key: 'powerpoint', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('PowerPoint presentation', { context: 'file-kind' }) },
  ppsx: { key: 'powerpoint', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('PowerPoint slide show', { context: 'file-kind' }) },
  potx: { key: 'powerpoint', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('PowerPoint template', { context: 'file-kind' }) },
  odp: { tone: 'powerpoint', glyph: 'badge', badge: 'ODP', label: m('OpenDocument presentation', { context: 'file-kind' }) },
  key: { tone: 'powerpoint', glyph: 'badge', badge: 'KEY', label: m('Keynote presentation', { context: 'file-kind' }) },
  svg: { tone: 'vector', glyph: 'badge', badge: 'SVG', label: m('SVG graphic', { context: 'file-kind' }) },
  md: { key: 'markdown', tone: 'text', glyph: 'badge', badge: 'MD', label: m('Markdown text', { context: 'file-kind' }) },
  markdown: { key: 'markdown', tone: 'text', glyph: 'badge', badge: 'MD', label: m('Markdown text', { context: 'file-kind' }) },
  txt: { tone: 'text', glyph: 'badge', badge: 'TXT', label: m('Plain text', { context: 'file-kind' }) },
  log: { tone: 'text', glyph: 'badge', badge: 'LOG', label: m('Log file', { context: 'file-kind' }) },
  py: { tone: 'code', glyph: 'badge', badge: 'PY', label: m('Python script', { context: 'file-kind' }) },
  js: { key: 'javascript', tone: 'code', glyph: 'badge', badge: 'JS', label: m('JavaScript file', { context: 'file-kind' }) },
  mjs: { key: 'javascript', tone: 'code', glyph: 'badge', badge: 'JS', label: m('JavaScript file', { context: 'file-kind' }) },
  cjs: { key: 'javascript', tone: 'code', glyph: 'badge', badge: 'JS', label: m('JavaScript file', { context: 'file-kind' }) },
  jsx: { key: 'javascript', tone: 'code', glyph: 'badge', badge: 'JSX', label: m('JavaScript file', { context: 'file-kind' }) },
  ts: { key: 'typescript', tone: 'code', glyph: 'badge', badge: 'TS', label: m('TypeScript file', { context: 'file-kind' }) },
  tsx: { key: 'typescript', tone: 'code', glyph: 'badge', badge: 'TSX', label: m('TypeScript file', { context: 'file-kind' }) },
  json: { tone: 'code', glyph: 'badge', badge: 'JSON', label: m('JSON file', { context: 'file-kind' }) },
  php: { tone: 'code', glyph: 'badge', badge: 'PHP', label: m('PHP script', { context: 'file-kind' }) },
  sh: { key: 'shell', tone: 'code', glyph: 'badge', badge: 'SH', label: m('Shell script', { context: 'file-kind' }) },
  bash: { key: 'shell', tone: 'code', glyph: 'badge', badge: 'SH', label: m('Shell script', { context: 'file-kind' }) },
  zsh: { key: 'shell', tone: 'code', glyph: 'badge', badge: 'SH', label: m('Shell script', { context: 'file-kind' }) },
  html: { key: 'html', tone: 'code', glyph: 'badge', badge: 'HTML', label: m('HTML document', { context: 'file-kind' }) },
  htm: { key: 'html', tone: 'code', glyph: 'badge', badge: 'HTML', label: m('HTML document', { context: 'file-kind' }) },
  css: { key: 'stylesheet', tone: 'code', glyph: 'badge', badge: 'CSS', label: m('Stylesheet', { context: 'file-kind' }) },
  scss: { key: 'stylesheet', tone: 'code', glyph: 'badge', badge: 'SCSS', label: m('Stylesheet', { context: 'file-kind' }) },
  less: { key: 'stylesheet', tone: 'code', glyph: 'badge', badge: 'LESS', label: m('Stylesheet', { context: 'file-kind' }) },
  sql: { tone: 'code', glyph: 'badge', badge: 'SQL', label: m('SQL file', { context: 'file-kind' }) },
  xml: { tone: 'code', glyph: 'badge', badge: 'XML', label: m('XML document', { context: 'file-kind' }) },
  yaml: { key: 'yaml', tone: 'code', glyph: 'badge', badge: 'YML', label: m('YAML file', { context: 'file-kind' }) },
  yml: { key: 'yaml', tone: 'code', glyph: 'badge', badge: 'YML', label: m('YAML file', { context: 'file-kind' }) },
  // fonts: the "Aa" of a type specimen, in the foreground like code
  ttf: { key: 'font', tone: 'font', glyph: 'badge', badge: 'Aa', label: m('Font (TrueType)', { context: 'file-kind' }) },
  otf: { key: 'font', tone: 'font', glyph: 'badge', badge: 'Aa', label: m('Font (OpenType)', { context: 'file-kind' }) },
  woff: { key: 'font', tone: 'font', glyph: 'badge', badge: 'Aa', label: m('Web font (WOFF)', { context: 'file-kind' }) },
  woff2: { key: 'font', tone: 'font', glyph: 'badge', badge: 'Aa', label: m('Web font (WOFF2)', { context: 'file-kind' }) },
};

/** Source files without a kind of their own ("RS source file"). */
const CODE_EXTENSIONS: ReadonlySet<string> = new Set([
  'toml', 'ini', 'rb', 'go', 'rs', 'java', 'kt', 'swift', 'c', 'h', 'cpp', 'cs', 'diff', 'patch', 'graphql', 'lua', 'pl', 'r', 'vue', 'svelte',
]);
const IMAGE_EXTENSIONS: ReadonlySet<string> = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'avif', 'tif', 'tiff', 'bmp', 'ico']);
const VIDEO_EXTENSIONS: ReadonlySet<string> = new Set(['mp4', 'mov', 'webm', 'm4v', 'avi', 'mkv']);
const AUDIO_EXTENSIONS: ReadonlySet<string> = new Set(['mp3', 'wav', 'm4a', 'ogg', 'oga', 'opus', 'flac', 'aac']);
const ARCHIVE_EXTENSIONS: ReadonlySet<string> = new Set(['zip', 'gz', 'tgz', 'tar', '7z', 'rar', 'bz2', 'xz']);

/** The kind of a family when the extension says nothing (a file without one, a provider's document). */
const KIND_BY_FAMILY: Readonly<Record<FileFamily, FileKind>> = {
  PDF: { key: 'pdf', tone: 'pdf', glyph: 'badge', badge: 'PDF', label: m('PDF document', { context: 'file-kind' }) },
  SPREADSHEET: { key: 'spreadsheet', tone: 'excel', glyph: 'badge', badge: 'X', label: m('Spreadsheet', { context: 'file-kind' }) },
  DOCUMENT: { key: 'document', tone: 'word', glyph: 'badge', badge: 'W', label: m('Text document', { context: 'file-kind' }) },
  PRESENTATION: { key: 'presentation', tone: 'powerpoint', glyph: 'badge', badge: 'P', label: m('Presentation', { context: 'file-kind' }) },
  TEXT: { key: 'text', tone: 'text', glyph: 'badge', badge: 'TXT', label: m('Plain text', { context: 'file-kind' }) },
  CODE: { key: 'code', tone: 'code', glyph: 'badge', badge: '</>', label: m('Source code', { context: 'file-kind' }) },
  IMAGE: { key: 'image', tone: 'image', glyph: 'image', badge: null, label: m('Image', { context: 'file-kind' }) },
  VECTOR: { key: 'svg', tone: 'vector', glyph: 'badge', badge: 'SVG', label: m('SVG graphic', { context: 'file-kind' }) },
  VIDEO: { key: 'video', tone: 'video', glyph: 'video', badge: null, label: m('Video', { context: 'file-kind' }) },
  AUDIO: { key: 'audio', tone: 'audio', glyph: 'audio', badge: null, label: m('Audio', { context: 'file-kind' }) },
  ARCHIVE: { key: 'archive', tone: 'archive', glyph: 'badge', badge: 'ZIP', label: m('Archive', { context: 'file-kind' }) },
  OTHER: { key: 'other', tone: 'other', glyph: 'blank', badge: null, label: m('Document', { context: 'file-kind' }) },
};

/** `jpeg` → `JPG`, `tiff` → `TIFF`: the format as a person writes it. */
const formatNameOf = (extension: string): string => (extension === 'jpeg' ? 'JPG' : extension === 'tif' ? 'TIFF' : extension.toUpperCase());

/**
 * The kind of a file (or folder): by its extension first (`pptx` → "PowerPoint presentation", badge `P`; `png` → "PNG
 * image", picture glyph; `py` → "Python script"), else by its family, else an unknown "XYZ file". One source for the
 * icon set and the "Kind" column of every view.
 */
export const fileKindOf = ({ family, extension, isFolder }: FileKindSource): FileKind => {
  if (isFolder || family === 'FOLDER') return FOLDER_KIND;
  const ext = (extension ?? '').trim().toLowerCase().replace(/^\./, '');
  if (ext !== '') {
    const known = KIND_BY_EXTENSION[ext];
    if (known) return { ...known, key: known.key ?? ext };
    const format = formatNameOf(ext);
    if (IMAGE_EXTENSIONS.has(ext) || (family === 'IMAGE' && !CODE_EXTENSIONS.has(ext))) {
      return { key: 'image', tone: 'image', glyph: 'image', badge: null, label: m('%format% image', { context: 'file-kind' }), replacements: { format } };
    }
    if (VIDEO_EXTENSIONS.has(ext) || family === 'VIDEO') {
      return { key: 'video', tone: 'video', glyph: 'video', badge: null, label: m('%format% video', { context: 'file-kind' }), replacements: { format } };
    }
    if (AUDIO_EXTENSIONS.has(ext) || family === 'AUDIO') {
      return { key: 'audio', tone: 'audio', glyph: 'audio', badge: null, label: m('%format% audio', { context: 'file-kind' }), replacements: { format } };
    }
    if (ARCHIVE_EXTENSIONS.has(ext) || family === 'ARCHIVE') {
      return { key: 'archive', tone: 'archive', glyph: 'badge', badge: format.slice(0, 4), label: m('%format% archive', { context: 'file-kind' }), replacements: { format } };
    }
    if (CODE_EXTENSIONS.has(ext)) {
      return { key: `code-${ext}`, tone: 'code', glyph: 'badge', badge: format.slice(0, 4), label: m('%format% source file', { context: 'file-kind' }), replacements: { format } };
    }
    if (family === 'OTHER') {
      return { key: 'other', tone: 'other', glyph: 'badge', badge: format.length <= 4 ? format : null, label: m('%format% file', { context: 'file-kind' }), replacements: { format } };
    }
  }
  return KIND_BY_FAMILY[family];
};

/** A translate function as `useTranslate().t` gives it. */
export type FileKindTranslate = (text: string, options: { context: string; replacements?: Record<string, string> }) => string;

/**
 * The "Kind" text of a file as the lists show it: the provider's own name of the type (`typeLabel`, "Google Docs"),
 * else the kind ("PowerPoint presentation", "PNG image", "Folder").
 */
export const fileKindLabelOf = (file: FileKindSource & { typeLabel?: string | null }, translate: FileKindTranslate): string => {
  const typeLabel = (file.typeLabel ?? '').trim();
  if (typeLabel !== '') return typeLabel;
  const kind = fileKindOf(file);
  return translate(kind.label, { context: kind.context ?? 'file-kind', replacements: kind.replacements ? { ...kind.replacements } : undefined });
};
