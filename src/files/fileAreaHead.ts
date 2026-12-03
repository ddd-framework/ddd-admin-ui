// The head of an open file area (board RB DS-10 / DS-12) and the filters of its toolbar (DS-16), as data.
// Pure: no React at run time (`ReactNode` is a type only), no storage, no clock (today comes in).
import type { ReactNode } from 'react';

import { m } from '../i18n/store.ts';
import type { FileTypeFilter } from './fileListPreferences.ts';
import type { FileAreaIconKind } from './fileView.ts';

/**
 * The tone of an area's type tile: the host's surface roles (`--surface-brand`, `--surface-highlight`,
 * `--surface-warm`, `--nav-active`, `--tint`); `drive` is a connected drive (the card with an edge, the provider's
 * logo bottom right).
 */
export type FileAreaTileTone = 'brand' | 'highlight' | 'warm' | 'ink' | 'mute' | 'drive';

/**
 * What the tile shows: an area kind of the navigator, or one of the kinds a head tells apart beside them — `team` (a
 * space of a whole team), `internal` (staff only, locked), `shared` (shared with outside people), `unassigned`.
 */
export type FileAreaTileKind = FileAreaIconKind | 'team' | 'internal' | 'shared' | 'unassigned';

const TILE_TONES: Readonly<Partial<Record<FileAreaTileKind, FileAreaTileTone>>> = {
  library: 'warm',
  team: 'brand',
  sharedDrive: 'brand',
  personal: 'highlight',
  world: 'brand',
  internal: 'ink',
  shared: 'highlight',
  campaign: 'warm',
  folder: 'mute',
  unassigned: 'mute',
  myDrive: 'drive',
  drive: 'drive',
  sharedFolder: 'drive',
  connection: 'drive',
};

/** The tone a tile of this kind takes when the host names none (an unknown kind: the quiet tint). */
export const defaultFileAreaTileToneOf = (kind: FileAreaTileKind | null | undefined): FileAreaTileTone => (kind ? (TILE_TONES[kind] ?? 'mute') : 'mute');

/** The tile of an area's head. */
export interface FileAreaTileView {
  kind?: FileAreaTileKind | null;
  /** Default `defaultFileAreaTileToneOf(kind)`. */
  tone?: FileAreaTileTone | null;
  /** An own icon instead of the kind's. */
  icon?: ReactNode;
  /** A small mark bottom right (the provider's logo of a connected drive). */
  badge?: ReactNode;
}

/**
 * The head of the open area (`FileManagerProps.areaHead`): it stands on the page ground (no card, no bar) — the type
 * tile, the eyebrow, the title with its chips, one facts line, the actions; the path with the usage below. The manager
 * adds what it owns itself: New folder and Upload files, the import sources, the area settings, the path and the
 * usage meter.
 */
export interface FileAreaHeadView {
  tile?: FileAreaTileView | null;
  /** The small line over the title (`Drive · Library`). */
  eyebrow?: ReactNode;
  /** Default: the area's name. */
  title?: ReactNode;
  /** Badges after the title (who sees the area, the reader's rights, a connection's state). */
  chips?: ReactNode;
  /** The facts line, joined by dots (`The shared folder of every admin`, `56 files`). */
  facts?: readonly ReactNode[];
  /** Host actions of this area (small glass pills in the facts row): `Open in Google Drive`, a switch between areas. */
  areaActions?: ReactNode;
  /** Crumbs before the area's own (the World, the connected account); default the area's `leadingCrumbs`. */
  pathLeading?: readonly string[] | null;
  /** An icon before the first crumb (the provider's logo). */
  pathIcon?: ReactNode;
  /** Right of the path instead of the usage meter (`Live from Google Drive · as of 09:41`). */
  meta?: ReactNode;
  /** The usage meter stays hidden (a connected drive has none of ours). */
  hideUsage?: boolean;
  /** Why the reader may not write here: the tooltip of the disabled write actions (default a generic sentence). */
  writeLockReason?: string | null;
  /** `false`: no "Read only" chip is added for a reader without write access (the head's chips say it already). */
  readOnlyChip?: boolean;
}

/** The usage as a meter: the share used (0–100, at least 1 when anything is used) and its tone (warning from 90 %). */
export const fileAreaUsageMeterOf = (usedBytes: number, quotaBytes: number): { percent: number; tone: 'normal' | 'warning' | 'danger' } => {
  const ratio = quotaBytes > 0 ? Math.min(Math.max(usedBytes, 0) / quotaBytes, 1) : 1;
  const percent = Math.round(ratio * 100);
  return { percent: usedBytes > 0 ? Math.max(percent, 1) : percent, tone: ratio >= 1 ? 'danger' : ratio >= 0.9 ? 'warning' : 'normal' };
};

// ─── The toolbar's filters (DS-16) ─────────────────────────────────────────────────────────────────────────────────

/** The names of the type filter's choices (the menu "Kind: …"). */
export const FILE_TYPE_FILTER_LABELS: Readonly<Record<FileTypeFilter, string>> = {
  FOLDER: m('Folders', { context: 'file-type-filter' }),
  PDF: m('PDF', { context: 'file-type-filter' }),
  DOCUMENT: m('Word', { context: 'file-type-filter' }),
  SPREADSHEET: m('Excel', { context: 'file-type-filter' }),
  PRESENTATION: m('PowerPoint', { context: 'file-type-filter' }),
  IMAGE: m('Images', { context: 'file-type-filter' }),
  VIDEO: m('Video', { context: 'file-type-filter' }),
  AUDIO: m('Audio', { context: 'file-type-filter' }),
  TEXT: m('Text', { context: 'file-type-filter' }),
  CODE: m('Code', { context: 'file-type-filter' }),
  ARCHIVE: m('Archives', { context: 'file-type-filter' }),
  OTHER: m('Other', { context: 'file-type-filter' }),
};

/** The URL keys of the toolbar's filters (the manager's names, before a host renames them). */
export type FileFilterUrlKey = 'types' | 'family' | 'ufrom' | 'uto' | 'from' | 'to' | 'by' | 'mine' | 'link' | 'target';

/** One active filter as a chip of the toolbar (DS-16): what it filters and the URL keys a click on × empties. */
export interface FileFilterChip {
  key: 'types' | 'updated' | 'created' | 'by' | 'mine' | 'link' | 'target' | 'family';
  /** The URL keys of the filter (all emptied together). */
  clears: readonly FileFilterUrlKey[];
}

/** The URL update that empties the keys (`{ ufrom: '', uto: '' }`). */
export const clearedFileFilterValuesOf = (keys: readonly FileFilterUrlKey[]): Partial<Record<FileFilterUrlKey, string>> => {
  const cleared: Partial<Record<FileFilterUrlKey, string>> = {};
  for (const key of keys) cleared[key] = '';
  return cleared;
};

/** The active filters of the toolbar, in the order of its controls (the search is no chip: the field shows it). */
export const fileFilterChipsOf = (values: Readonly<Partial<Record<string, string>>>): FileFilterChip[] => {
  const set = (key: string) => (values[key] ?? '') !== '';
  const chips: FileFilterChip[] = [];
  if (set('types')) chips.push({ key: 'types', clears: ['types'] });
  if (set('family')) chips.push({ key: 'family', clears: ['family'] });
  if (set('ufrom') || set('uto')) chips.push({ key: 'updated', clears: ['ufrom', 'uto'] });
  if (set('from') || set('to')) chips.push({ key: 'created', clears: ['from', 'to'] });
  if (set('by')) chips.push({ key: 'by', clears: ['by'] });
  if (set('mine')) chips.push({ key: 'mine', clears: ['mine'] });
  if (set('link')) chips.push({ key: 'link', clears: ['link'] });
  if (set('target')) chips.push({ key: 'target', clears: ['target'] });
  return chips;
};

/** The state the list card shows instead of rows (DS-22); `rows` = the list itself. */
export type FileListStateKind = 'loading' | 'error' | 'empty' | 'noResults' | 'rows';

export const fileListStateOf = ({
  isLoading,
  isError,
  count,
  filterActive,
}: {
  isLoading: boolean;
  isError: boolean;
  count: number;
  filterActive: boolean;
}): FileListStateKind => {
  if (count > 0) return 'rows';
  if (isLoading) return 'loading';
  if (isError) return 'error';
  return filterActive ? 'noResults' : 'empty';
};
