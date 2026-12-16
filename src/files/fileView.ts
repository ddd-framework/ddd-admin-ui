/**
 * The view models of the file manager. A host's adapter maps its own payloads (entities, projections, drive nodes) onto
 * these, so the blocks of this entry import no model and no API.
 *
 * Ids and area keys are opaque: a number or a string, compared as text (`sameFileId`). Date-times are the backend's
 * offsetless UTC strings (`Y-m-d H:i:s`), drawn with `DateCell` / `formatDateTime`, never `new Date(value)`.
 */

import type { ReactNode } from 'react';

import { formatUiNumber } from '../i18n/format.ts';
import { m, type TranslateFn } from '../i18n/store.ts';
import type { FileDownloadOptions } from './fileManagerAdapter.ts';

/** An id of a file, folder, version or link target. */
export type FileItemId = string | number;

/** The key of one file area (a space, a tenant's area, a project's files): opaque to the manager. */
export type FileAreaKey = string | number;

/** Two ids name the same item (a number and its text are equal). */
export const sameFileId = (left: FileItemId | null | undefined, right: FileItemId | null | undefined): boolean =>
  left === null || left === undefined || right === null || right === undefined ? left === right : String(left) === String(right);

/** What kind of file it is: icon, filter and preview follow it. */
export const FILE_FAMILIES = [
  'PDF',
  'SPREADSHEET',
  'DOCUMENT',
  'PRESENTATION',
  'TEXT',
  'CODE',
  'IMAGE',
  'VECTOR',
  'VIDEO',
  'AUDIO',
  'ARCHIVE',
  'OTHER',
] as const;

export type FileFamily = (typeof FILE_FAMILIES)[number];

export const FILE_FAMILY_LABELS: Readonly<Record<FileFamily, string>> = {
  PDF: m('PDF'),
  SPREADSHEET: m('Spreadsheet'),
  DOCUMENT: m('Document'),
  PRESENTATION: m('Presentation'),
  TEXT: m('Text'),
  CODE: m('Code', { context: 'file-family' }),
  IMAGE: m('Image'),
  VECTOR: m('SVG graphic'),
  VIDEO: m('Video'),
  AUDIO: m('Audio'),
  ARCHIVE: m('Archive'),
  OTHER: m('Other file'),
};

// The same lists as the drive's `DriveFileFamily` (ddd-clouddrive), plus the Apple formats the drive leaves as OTHER.
const EXTENSIONS_BY_FAMILY: Readonly<Partial<Record<FileFamily, readonly string[]>>> = {
  PDF: ['pdf'],
  SPREADSHEET: ['xlsx', 'xls', 'ods', 'csv', 'tsv', 'numbers'],
  DOCUMENT: ['docx', 'doc', 'odt', 'rtf', 'pages'],
  PRESENTATION: ['pptx', 'ppt', 'odp', 'key'],
  CODE: [
    'json', 'xml', 'yaml', 'yml', 'toml', 'ini', 'html', 'htm', 'css', 'scss', 'sass', 'less', 'js', 'mjs', 'cjs', 'jsx', 'ts',
    'tsx', 'vue', 'svelte', 'php', 'py', 'rb', 'java', 'kt', 'kts', 'scala', 'groovy', 'gradle', 'go', 'rs', 'c', 'h', 'cc',
    'cpp', 'hpp', 'cs', 'swift', 'dart', 'lua', 'pl', 'r', 'sh', 'bash', 'zsh', 'ps1', 'bat', 'sql', 'graphql',
  ],
  TEXT: ['txt', 'text', 'md', 'markdown', 'rst', 'log'],
  IMAGE: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'avif', 'bmp', 'tif', 'tiff'],
  VECTOR: ['svg'],
  VIDEO: ['mp4', 'mov', 'webm', 'm4v', 'avi', 'mkv'],
  AUDIO: ['mp3', 'm4a', 'wav', 'ogg', 'oga', 'flac', 'aac', 'opus', 'wma', 'aif', 'aiff', 'mid', 'midi', 'amr'],
  ARCHIVE: ['zip', 'gz', 'tgz', 'tar', '7z', 'rar'],
};

const FAMILY_BY_EXTENSION: Readonly<Record<string, FileFamily>> = Object.fromEntries(
  (Object.entries(EXTENSIONS_BY_FAMILY) as [FileFamily, readonly string[]][]).flatMap(([family, extensions]) =>
    extensions.map(extension => [extension, family] as const)
  )
);

/** Exact content types of code and markup (the drive's `CONTENT_TYPES_BY_FAMILY` for CODE). */
const CODE_CONTENT_TYPES: ReadonlySet<string> = new Set([
  'application/json', 'application/ld+json', 'application/xml', 'text/xml', 'application/x-yaml', 'application/yaml',
  'text/yaml', 'text/x-yaml', 'application/toml', 'text/x-toml', 'text/html', 'application/xhtml+xml', 'text/css',
  'text/javascript', 'application/javascript', 'application/x-javascript', 'application/typescript', 'text/x-typescript',
  'application/x-php', 'text/x-php', 'application/x-httpd-php', 'text/x-python', 'text/x-script.python',
  'application/x-python-code', 'text/x-java', 'text/x-java-source', 'text/x-c', 'text/x-csrc', 'text/x-chdr', 'text/x-c++',
  'text/x-c++src', 'text/x-csharp', 'text/x-go', 'text/x-rust', 'text/x-ruby', 'application/x-ruby', 'text/x-kotlin',
  'text/x-swift', 'text/x-shellscript', 'application/x-sh', 'application/x-shellscript', 'text/x-sh', 'application/sql',
  'text/x-sql',
]);

/** The family of an extension (lower case, without the dot); `OTHER` for an unknown one. */
export const fileFamilyOfExtension = (extension: string): FileFamily => FAMILY_BY_EXTENSION[extension.toLowerCase()] ?? 'OTHER';

/** The family of a MIME type (`image/png` → `IMAGE`), `null` when the type says nothing about it. */
export const fileFamilyOfContentType = (contentType: string | null | undefined): FileFamily | null => {
  const type = (contentType ?? '').split(';')[0]?.trim().toLowerCase() ?? '';
  if (type === '') return null;
  if (type === 'application/pdf') return 'PDF';
  if (type === 'image/svg+xml') return 'VECTOR';
  if (CODE_CONTENT_TYPES.has(type)) return 'CODE';
  if (type === 'application/ogg') return 'AUDIO';
  if (type.startsWith('image/')) return 'IMAGE';
  if (type.startsWith('video/')) return 'VIDEO';
  if (type.startsWith('audio/')) return 'AUDIO';
  if (type.startsWith('text/csv') || type === 'text/tab-separated-values' || type.includes('spreadsheet') || type.includes('excel')) return 'SPREADSHEET';
  if (type.includes('presentation') || type.includes('powerpoint')) return 'PRESENTATION';
  if (type.includes('wordprocessing') || type === 'application/msword' || type.includes('opendocument.text')) return 'DOCUMENT';
  if (type === 'application/rtf' || type === 'text/rtf') return 'DOCUMENT';
  if (type.startsWith('text/')) return 'TEXT';
  if (type.includes('zip') || type.includes('compressed') || type === 'application/x-tar' || type === 'application/gzip') return 'ARCHIVE';
  return null;
};

/** The state of the malware check of a file (version). */
/** `BLOCKED`: refused by the area's type rules (not malware); `INFECTED`: refused by the malware check. */
export const FILE_SCAN_STATUSES = ['UPLOADING', 'PENDING', 'CLEAN', 'INFECTED', 'BLOCKED', 'FAILED', 'SKIPPED'] as const;

export type FileScanStatus = (typeof FILE_SCAN_STATUSES)[number];

/** A reference to one link target of a file (`kind` names the target type the adapter declares). */
export interface FileLinkRef {
  kind: string;
  id: FileItemId;
}

/** A link of a file as chips and the drawer show it. */
export interface FileLinkView extends FileLinkRef {
  name: string;
}

/** One file as the list, the grid and the trash draw it. */
/** One size of a tile picture ({@link FileView.tileSources}): its URL and its pixel size. */
export interface FileTileSource {
  url: string;
  width: number;
  height: number;
}

export interface FileView {
  id: FileItemId;
  areaKey: FileAreaKey;
  /** `null` = the area's root. */
  folderId: FileItemId | null;
  /** The folder's name for the table's Folder column (`null` = root; omitted = looked up in the loaded tree). */
  folderName?: string | null;
  /** Full name including the extension (`Budget 2026.xlsx`). */
  name: string;
  /** Lower case, without the dot (`xlsx`); `''` without one. */
  extension: string;
  family: FileFamily;
  mimeType?: string | null;
  /** Size of the current version (or, without one, of the newest). */
  sizeBytes: number;
  /**
   * Identifies the content the file shows (the current version's number or id): it changes whenever another version
   * becomes current (an upload, a restore), so a preview loaded before is fetched again. Absent = unknown.
   */
  contentVersion?: number | string | null;
  description?: string | null;
  /**
   * The scan state of the current (released) version, or — while there is none — of the newest version. Areas without a
   * malware check pass `SKIPPED` (released) or `CLEAN`.
   */
  scanStatus: FileScanStatus;
  /** A newer version is being checked while the current one stays available. */
  hasPendingVersion?: boolean;
  /**
   * The check state of the newest version while it is not the current one (`PENDING` while checked, `FAILED` when the
   * check could not run, `INFECTED` when it was blocked); absent = unknown (`hasPendingVersion` alone).
   */
  newestVersionStatus?: FileScanStatus | null;
  /** The newest version's number while it is not the current one (shown with its state). */
  newestVersionNumber?: number | null;
  /** Why the newest version was refused or failed (a short server text), when known. */
  newestVersionReason?: string | null;
  /**
   * The server's code of why the newest version was refused or failed (e.g. `SCAN_TOO_LARGE`,
   * {@link FILE_SCAN_LIMIT_REASON_CODE}), when known. A screen shows its own text for a code it knows and never the
   * server's text {@link FileView.newestVersionReason} beside it.
   */
  newestVersionReasonCode?: string | null;
  /** The size limit of the malware check the newest version was above (`SCAN_TOO_LARGE`), in bytes, when known. */
  newestVersionScanLimitBytes?: number | null;
  /** Changes of a working copy are not committed yet (capability `workingCopy`). */
  hasWorkingCopyChanges?: boolean;
  /** Short-lived thumbnail URL of a released image (or a page rendition); absent otherwise. */
  thumbnailUrl?: string | null;
  /**
   * A picture the server made of the file for a grid tile (about 960 px, e.g. WebP), also for types the browser cannot
   * show (HEIC, SVG). Tiles prefer it to {@link FileView.thumbnailUrl}; it says nothing about the original's type.
   */
  tileUrl?: string | null;
  /**
   * The tile picture in several sizes, when the server made more than one (e.g. its thumbnail and its tile picture of
   * the same version): the grid draws them as `srcset` and the browser takes the smallest that fills the drawn picture
   * at the screen's pixel density (`fileTileSizesOf`, by the tile's fit). Each names its pixel size. Absent or fewer than two: the tile draws {@link FileView.tileUrl}
   * (else the thumbnail) alone, as before.
   */
  tileSources?: readonly FileTileSource[] | null;
  /**
   * The first lines of a text, code, CSV or Markdown file as plain text (at most 8 lines and 600 characters, lines
   * joined with `\n`), for a grid tile without a picture: drawn as text in a monospace block, never as markup or
   * Markdown ({@link fileTileExcerptOf}). Absent / null: the tile shows the picture or the family icon as before.
   */
  previewExcerpt?: string | null;
  /**
   * A large picture the server made of the file (about 2048 px) for the preview of a picture: shown instead of
   * fetching the original, also for HEIC and SVG. It says nothing about whether the browser can show the original.
   */
  previewUrl?: string | null;
  /**
   * The server shows this file as a PDF it renders itself (a Word, Excel or PowerPoint document): the preview asks
   * `getDownload` with `variant: 'PDF_RENDITION'` and draws the answer like a PDF. Absent / `false`: no rendition.
   */
  hasPdfRendition?: boolean;
  /**
   * The server shows this vector file (an SVG) as a picture from a copy it sanitised itself — no script, no handler,
   * no reference to another resource — served as `image/svg+xml`: the preview asks `getDownload` with
   * `variant: 'SANITIZED_IMAGE'` and draws the answer in an `<img>`, never the uploaded bytes. Absent / `false`: the
   * file has no preview.
   */
  hasSanitizedImage?: boolean;
  /** Links under the reader's rights (capability `links`). */
  links?: readonly FileLinkView[];
  /** Display name of the uploader. */
  uploadedBy?: string | null;
  /** Display name of the account the uploader acted for (impersonation), shown as "(on behalf: …)". */
  uploadedOnBehalfOf?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  /** Trash only. */
  deletedAt?: string | null;
  deletedBy?: string | null;
  /** Trash only: when the file is removed for good. */
  purgeAfter?: string | null;
  /**
   * Trash only: the row is a trashed folder (with its content), not a file. Restore and final delete take its id like
   * a file's; it has no details, no download and no versions.
   */
  isFolder?: boolean;
  /**
   * Where the file comes from when it is not kept by this area itself (a connected drive of another provider, a copy
   * of such a file): the facts the drawer lists under "Origin" (provider, account, connection, root, path, who changed
   * it), links into the provider's own UI and one note. Absent: no origin section.
   */
  origin?: FileOriginView | null;
  /** What the reader may do with the file here, in one sentence (the drawer's "Your access"). */
  accessNote?: string | null;
  /** The reader's level as a chip next to `accessNote` (`Read only`, `Write`, `Write and delete`). */
  accessLabel?: string | null;
  /** The tone of that chip. */
  accessTone?: 'neutral' | 'info' | 'warning' | null;
  /** The path an agent reads the file under (the drawer offers it to copy: "Path for the agent"). */
  agentPath?: string | null;
  /** The file has no size of its own (a provider's native document): its size is drawn as “—”, never “0 B”. */
  hasNoSize?: boolean;
  /** The provider's name of the file's type (`Google Docs`), drawn instead of the extension or family on the card and in the drawer. */
  typeLabel?: string | null;
  /** Where the file lies, as the drawer's subtitle names it after the type (`Marketing / Campaigns 2027`). */
  locationLabel?: string | null;
  /**
   * A short note where the file came from, drawn as a chip on the card and in the list's status column (`Copy from
   * Google Drive`); the drawer's `origin` card holds the facts. Absent: no chip.
   */
  originLabel?: string | null;
  /**
   * Name, description and the other facts are kept by the file's provider: the drawer shows them read only (its origin
   * card) and offers no details form and no Save. Actions (download, copy, delete) stay as the rights allow.
   */
  detailsReadOnly?: boolean;
}

/** One fact of a file's origin (`Provider`, `Account`, `Connection`, …), already translated by the host. */
export interface FileOriginFact {
  id: string;
  label: string;
  value: string;
  /** A second, quieter text after the value (`For all admins`). */
  hint?: string | null;
}

/** A link into the provider's own UI (`Open in the provider`); only `https://` addresses are drawn. */
export interface FileOriginLink {
  label: string;
  href: string;
}

/** Where a file comes from (`FileView.origin`). */
export interface FileOriginView {
  facts: readonly FileOriginFact[];
  links?: readonly FileOriginLink[];
  /** One sentence below the facts (`Versions and history of this file are kept by the provider.`). */
  note?: string | null;
}

/** An `https://` address as a page may carry it, else `null` (no other scheme becomes an `href`). */
export const safeHttpsLinkOf = (link: string | null | undefined): string | null => {
  const address = (link ?? '').trim();
  return /^https:\/\/[^\s]+$/i.test(address) ? address : null;
};

/** One stored version of a file (drawer). */
export interface FileVersionView {
  id: FileItemId;
  versionNumber: number;
  sizeBytes: number;
  scanStatus: FileScanStatus;
  /** Signature name (`INFECTED`) or why it could not be scanned. */
  scanResultDetail?: string | null;
  /** The released version the file downloads by default. */
  isCurrent: boolean;
  uploadedBy?: string | null;
  /** Display name of the account the uploader acted for (impersonation), shown as "(on behalf: …)". */
  uploadedOnBehalfOf?: string | null;
  createdAt?: string | null;
  /** Free text stored with the version (a person's or the agent's note). */
  comment?: string | null;
  /** A note the system wrote, drawn in the reader's language (wins over `comment`). */
  systemNote?: FileVersionSystemNote | null;
  /** The reader may put this version in the trash on its own; `null` / absent = the backend cannot trash versions. */
  canTrash?: boolean | null;
  /** Why not (`canTrash` false). */
  trashRefusal?: FileVersionTrashRefusal | null;
}

/** Why a version cannot go to the trash: the one the file shows, its newest, no right to change the file, held by a transfer. */
export type FileVersionTrashRefusal = 'current' | 'latest' | 'noRight' | 'locked';

/** What the system noted on a version; unknown codes fall back to `comment`. */
export interface FileVersionSystemNote {
  /** `RESTORED_FROM_VERSION`, `MOVED_FROM_AREA`, `COPIED_FROM_PATH` (others: not drawn). */
  code: string;
  /** RESTORED_FROM_VERSION: the restored version's number. */
  versionNumber?: number | null;
  /** MOVED_FROM_AREA: the area the file came from (absent when the reader may not see it). */
  sourceAreaName?: string | null;
  /** COPIED_FROM_PATH: the path the file was copied from (absent when the reader may not see it). */
  sourcePath?: string | null;
}

/** The system note codes the file manager draws. */
export const FILE_VERSION_NOTE_CODES = ['RESTORED_FROM_VERSION', 'MOVED_FROM_AREA', 'COPIED_FROM_PATH'] as const;

/** One entry of a file's activity (capability `activity`). */
export interface FileEventView {
  id: FileItemId;
  /** The backend's event type (`UPLOADED`, `RENAMED`, …); unknown types are shown as they are. */
  type: string;
  occurredAt?: string | null;
  /** Display name; `null` = a system action (scan, purge). */
  actor?: string | null;
  /** Who acted on behalf of the actor, when someone did. */
  impersonatedBy?: string | null;
  /** A short human detail (`"Report.pdf" → "Report 2026.pdf"`, `v3`). */
  detail?: string | null;
  /** Who acted: `staff` or `partner` (an access event), when the backend says. */
  audience?: string | null;
  /** What was opened: a preview or the original (an access event). */
  variant?: string | null;
  /** The reader's public address (an access event; only staff readers get it). */
  clientIp?: string | null;
}

/** The drawer's file: the list facts plus content hash, versions and activity. */
export interface FileDetailView extends FileView {
  sha256?: string | null;
  versions?: readonly FileVersionView[];
  events?: readonly FileEventView[];
  /**
   * What a vision model saw in the picture (a machine caption): the drawer shows it in full as the block "Description
   * (AI)" with an "AI-generated" mark and its date, as plain text (never HTML or markdown). Absent / null: no block.
   */
  aiDescription?: FileAiDescriptionView | null;
}

/** A picture's AI description (model output: foreign text, shown as plain text only). */
export interface FileAiDescriptionView {
  /** The description; an empty text draws no block. */
  text: string;
  /** When it was made (an ISO or `Y-m-d H:i:s` date-time); null: no date shown. */
  generatedAt?: string | null;
  /** The model that wrote it (shown as a tooltip of the AI mark); null when unknown. */
  model?: string | null;
  /** The language of `text` (`de`, `en`), set as the block's `lang`; null when unknown. */
  languageCode?: string | null;
}

/** The AI description the drawer shows: the detail's, trimmed, or null when there is none or it has no text. */
export const fileAiDescriptionOf = (detail: Pick<FileDetailView, 'aiDescription'> | null | undefined): FileAiDescriptionView | null => {
  const aiDescription = detail?.aiDescription;
  if (!aiDescription || typeof aiDescription.text !== 'string') return null;
  const text = aiDescription.text.trim();
  return text === '' ? null : { ...aiDescription, text };
};

/** One folder (the tree is loaded flat). */
export interface FolderView {
  id: FileItemId;
  areaKey: FileAreaKey;
  /** `null` = a top-level folder of the area. */
  parentId: FileItemId | null;
  name: string;
  /** Files directly in this folder (not trashed), when the backend sends it. */
  fileCount?: number | null;
  /** Files and folders directly inside (a backend that counts entries, not files); used when `fileCount` is absent. */
  entryCount?: number | null;
  /** Display name of the account that created the folder. */
  createdBy?: string | null;
  /** Display name of the account the creator acted for (impersonation), shown as "(on behalf: …)". */
  createdOnBehalfOf?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** An area the manager can show (the tree's roots when there is more than one) or move to. */
export interface FileAreaRefView {
  key: FileAreaKey;
  name: string;
  /** A group heading in pickers (`Customers`, `Projects`). */
  groupLabel?: string | null;
  /**
   * The navigator (`FileManager navigator`): the section the area is listed in (`FileAreaSectionView.key`); absent =
   * the first section.
   */
  sectionKey?: string | null;
  /** The navigator: the group node it hangs under (`FileAreaGroupView.key`); absent = directly in its section. */
  groupKey?: string | null;
  /** The navigator: listed first in its section, never collapsed into a group (a library, the reader's own area). */
  pinned?: boolean;
  /** The navigator's icon of the area. */
  iconKind?: FileAreaIconKind | null;
  /** A second line (`Shared drive`, `Folder · My Drive / Sales`). */
  detail?: string | null;
  /** A state dot: `warning` or `error` with `statusLabel` (`Expired`); absent or `ok` = usable. */
  status?: FileAreaStatus | null;
  statusLabel?: string | null;
  /** The navigator row's tooltip: the full name, its kind, where it belongs (`My Drive/Clients · Shared folder · alex@…`). */
  tooltip?: string | null;
  /** Crumbs before the area's own in the folder bar (plain text; the account of a connected drive). */
  leadingCrumbs?: readonly string[] | null;
  /**
   * The navigator: extra indentation steps of the row (a test area listed under the pinned area it belongs to). The
   * row keeps its place in the order given; default 0.
   */
  depth?: number;
  /**
   * The navigator: drawn dimmed (an area listed only on request, a test area). Outside the pinned ones such rows follow
   * the other rows of their section (after its "N more" row).
   */
  dimmed?: boolean;
  /** The navigator: a short badge after the name (`Test`), already translated. */
  badge?: string | null;
  /**
   * The area keeps no entries in the manager's trash over every area (a connected drive with its provider's own trash).
   * Where the manager has an overview, its navigator still offers the trash, opened without an area (filter: every
   * area); the host serves `tab=trash` without an area with the adapter that holds the trash over every area.
   */
  trashExcluded?: boolean;
}

/**
 * The group label to show beside an area's name (`Marketing · Customers`), or `null` when there is none or it only
 * repeats the name (trimmed, case ignored): a group of one area named like it reads "Library", never
 * "Library · Library".
 */
export const fileAreaGroupLabelBesideNameOf = (area: Pick<FileAreaRefView, 'name' | 'groupLabel'>): string | null => {
  const groupLabel = area.groupLabel?.trim();
  if (!groupLabel) return null;
  return groupLabel.toLocaleLowerCase() === area.name.trim().toLocaleLowerCase() ? null : groupLabel;
};

/**
 * The icons the navigator draws for an area or a group (pure data; the tree maps them to icons): `myDrive` a drive,
 * `sharedDrive` a team's space (people), `teamDrive` a provider's shared drive (a drive with people), `sharedFolder` a
 * folder someone shared, `team` a team's area, `internal` an area only the staff sees (a lock), `shared` an area shared
 * with partners (a handshake), `inbox` areas without an owner, `test` test areas.
 */
export type FileAreaIconKind =
  | 'library'
  | 'personal'
  | 'world'
  | 'campaign'
  | 'folder'
  | 'sharedDrive'
  | 'teamDrive'
  | 'sharedFolder'
  | 'myDrive'
  | 'drive'
  | 'connection'
  | 'team'
  | 'internal'
  | 'shared'
  | 'inbox'
  | 'test'
  | 'area';

/** The state of an area or a connection in the navigator. */
export type FileAreaStatus = 'ok' | 'warning' | 'error';

/** A section of the navigator (`Ours`, `Connected drives`), in the order given. */
export interface FileAreaSectionView {
  key: string;
  /** The heading; `''` = no heading. */
  label: string;
  /** The number of the section's rows right of the heading (`Worlds 20`). */
  showCount?: boolean;
  /**
   * Shows the first rows only (pinned rows, the row of the open area and dimmed rows not counted); the others wait
   * behind a row "N more" that opens them. The filter field shows every row.
   */
  visibleLimit?: number;
  /** The text of that row with `%count%` (`%count% more Worlds`), already translated; default "%count% more". */
  moreLabel?: string | null;
}

/**
 * A group node of the navigator: `group` collects areas of one kind (`Worlds`, 38 areas) and is collapsed above the
 * navigator's `collapseAbove`; `connection` is the account an external area belongs to (always open, with its state).
 * A group is no area (it only expands), unless it names its own area in `areaKey`.
 */
export interface FileAreaGroupView {
  key: string;
  label: string;
  kind: 'group' | 'connection';
  /** The section it is listed in; absent = the first section. */
  sectionKey?: string | null;
  /** A second line (the connected address). */
  detail?: string | null;
  iconKind?: FileAreaIconKind | null;
  status?: FileAreaStatus | null;
  statusLabel?: string | null;
  /** A `group` that starts collapsed whatever its size (a World with its areas); it opens while it holds the open area. */
  startsCollapsed?: boolean;
  /** The row's tooltip (the full name, the account). */
  tooltip?: string | null;
  /** A short mark (initials, `GV`) drawn in a small brand tile instead of the icon (a World). */
  mark?: string | null;
  /** The group's own icon (a provider's logo), drawn before `mark` and `iconKind`. */
  iconNode?: ReactNode;
  /** A `group`'s count after its label; default shown, `false` hides it (a World with its few areas). */
  showCount?: boolean;
  /** Drawn dimmed (listed only on request, a test World); follows the other rows of its section. */
  dimmed?: boolean;
  /** A short badge after the label (`Test`), already translated. */
  badge?: string | null;
  /**
   * A `group`'s own area (one of `areas`): its row opens that area like an area row (a World whose row is its shared
   * area), the group's other areas are listed below it, and the chevron is drawn only when there are any. The area is
   * not listed again below. Absent, or the area not among `areas` = the group only expands.
   */
  areaKey?: FileAreaKey | null;
  /**
   * A small icon after the label that says who sees the group's own area (`shared`: partners see it), with
   * `accessLabel` (already translated) as its tooltip and screen-reader text.
   */
  accessIconKind?: FileAreaIconKind | null;
  accessLabel?: string | null;
}

/** One link target offered by the link dialog (a target of the adapter's kinds), its sub-targets nested. */
export interface LinkTargetView {
  kind: string;
  id: FileItemId;
  name: string;
  /** A hint next to the name (where it belongs). */
  hint?: string | null;
  children?: readonly LinkTargetView[];
}

/** What the link dialog may offer. */
export interface LinkTargetsView {
  targets: readonly LinkTargetView[];
}

/** One allowed extension of the area (the upload pre-check). */
export interface AllowedFileTypeView {
  extension: string;
  family: FileFamily;
}

/** One area: switch, quota, usage, per-file limit and the allow-list for the client pre-check. */
export interface FileAreaView {
  areaKey: FileAreaKey;
  /** `false`: uploads and changes are switched off (downloads stay possible). Default `true`. */
  isEnabled?: boolean;
  /** `null` / absent: no limit shown. */
  quotaBytes?: number | null;
  usedBytes?: number | null;
  /** `null` / absent: no per-file limit in the pre-check. */
  maxFileSizeBytes?: number | null;
  /** Absent: every extension may be uploaded (the server decides). */
  allowedTypes?: readonly AllowedFileTypeView[] | null;
  /** Days a trashed file stays restorable; absent = not said. */
  trashRetentionDays?: number | null;
  /** What the quota counts (a sentence for the quota pill's tooltip); default: every kept version and the trash. */
  quotaNote?: string | null;
  fileCount?: number | null;
  folderCount?: number | null;
  /** What the usage is made of (the quota pill's tooltip): e.g. current versions, older versions, trash, uploads. */
  usageParts?: readonly FileAreaUsagePart[] | null;
}

/** One part of an area's usage. */
export interface FileAreaUsagePart {
  /** Shown as given (translate it before). */
  label: string;
  bytes: number;
}

/**
 * The server's reason code of a version above the size limit of the malware check: stored, not checked, locked for
 * everyone; the server checks it by itself once its limit allows the size.
 */
export const FILE_SCAN_LIMIT_REASON_CODE = 'SCAN_TOO_LARGE';

/**
 * What the newest, not yet current version of a file is: being checked, check failed, refused by the type rules
 * (`blocked`), locked because it is above the size limit of the malware check (`tooLargeForCheck`), refused by the
 * malware check (`infected`); `null` = nothing to say.
 */
export type FileNewestVersionState = 'checking' | 'failed' | 'blocked' | 'tooLargeForCheck' | 'infected';

/** The state of a file's newest version that is not current yet (`hasPendingVersion` / `newestVersionStatus`). */
export const newestVersionStateOf = (
  file: Pick<FileView, 'hasPendingVersion' | 'newestVersionStatus' | 'newestVersionReasonCode'>
): FileNewestVersionState | null => {
  switch (file.newestVersionStatus) {
    case 'INFECTED':
      return 'infected';
    case 'BLOCKED':
      return file.newestVersionReasonCode === FILE_SCAN_LIMIT_REASON_CODE ? 'tooLargeForCheck' : 'blocked';
    case 'FAILED':
      return 'failed';
    case 'PENDING':
    case 'UPLOADING':
      return 'checking';
    default:
      return file.hasPendingVersion ? 'checking' : null;
  }
};

/**
 * The line under a newest version's state: its number, then why it is not current. A version above the limit of the
 * malware check names the limit (`limitText`, built by the caller from {@link formatBytes} of the limit; null = no
 * limit known, nothing). Any other version with a reason code shows nothing more (the state's own text says it); only
 * a reason without a code shows the server's text. Empty = no line.
 */
export const newestVersionDetailPartsOf = (
  file: Pick<FileView, 'newestVersionNumber' | 'newestVersionReason' | 'newestVersionReasonCode'>,
  versionText: (versionNumber: number) => string,
  limitText: () => string | null
): string[] => {
  const reasonText = file.newestVersionReasonCode === FILE_SCAN_LIMIT_REASON_CODE
    ? limitText()
    : file.newestVersionReasonCode
      ? null
      : (file.newestVersionReason ?? null);
  return [file.newestVersionNumber ? versionText(file.newestVersionNumber) : null, reasonText].filter((part): part is string => Boolean(part));
};

/** How often the drawer fetches a file again while one of its versions is being checked. */
export const FILE_CHECK_POLL_INTERVAL_MS = 4000;

/**
 * Whether a file has a version that is still being uploaded or checked: its shown version (`scanStatus`) or a newer one
 * (`newestVersionStateOf()` = `checking`). The drawer polls while this is true.
 */
export const isFileBeingChecked = (file: Pick<FileView, 'scanStatus' | 'hasPendingVersion' | 'newestVersionStatus'>): boolean =>
  file.scanStatus === 'UPLOADING' || file.scanStatus === 'PENDING' || newestVersionStateOf(file) === 'checking';

/** A download (or preview) link of the release gate. */
export interface FileDownloadView {
  /** The link; `''` while `state` is not `ready`. */
  url: string;
  fileName: string;
  expiresAt?: string | null;
  /**
   * Only for what the server derives from the file (`variant: 'PDF_RENDITION'`, `'SANITIZED_IMAGE'`): `pending` = it
   * is being made (ask again shortly), `failed` = none could be made (`message` says why, when the server said it).
   * Absent = `ready`.
   */
  state?: 'ready' | 'pending' | 'failed';
  message?: string | null;
}

/** A link a move to another area removes (its target is not part of the target area). */
export interface FileMoveUnlinkView {
  fileId: FileItemId;
  fileName: string;
  kind: string;
  /** `null` when the reader cannot see the target any more. */
  targetName: string | null;
}

/** What a move to another area would do (shown by its confirmation). */
export interface FileMovePreviewView {
  sourceAreaName: string | null;
  targetAreaName: string | null;
  /** `Folder / Subfolder` of the target, `''` = its root. */
  targetFolderPath: string;
  isCrossArea: boolean;
  fileCount: number;
  folderCount: number;
  /** Bytes the target area takes over (every kept version). */
  movedBytes: number;
  targetUsedBytes: number;
  targetQuotaBytes?: number | null;
  quotaExceeded: boolean;
  unlinks: readonly FileMoveUnlinkView[];
  /** Names that exist already in the target folder (the move is refused). */
  nameConflicts: readonly string[];
  /** Other reasons the move is refused. */
  blockingReasons: readonly string[];
  canMove: boolean;
}

// ─── Derived facts ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Released for download and preview: `CLEAN`, or `SKIPPED` (an area without a malware check). */
export const isFileReleased = (status: FileScanStatus): boolean => status === 'CLEAN' || status === 'SKIPPED';

/** Raster types a browser may show inline (served with their own type, never sniffed). */
const INLINE_IMAGE_EXTENSIONS: ReadonlySet<string> = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp']);

export type FilePreviewKind = 'image' | 'sanitized-image' | 'pdf' | 'pdf-rendition' | 'markdown' | 'code' | 'text' | 'csv' | 'video' | 'audio' | 'none';

const OFFICE_PAGE_FAMILIES: ReadonlySet<FileFamily> = new Set(['DOCUMENT', 'SPREADSHEET', 'PRESENTATION']);
const TEXT_EXTENSIONS: ReadonlySet<string> = new Set(['txt', 'log']);
const MARKDOWN_EXTENSIONS: ReadonlySet<string> = new Set(['md', 'markdown']);

/**
 * Source files shown as text with their language (the name a highlighter knows). HTML and SVG are not in the list: they
 * are never shown, neither as markup nor as text.
 */
const CODE_LANGUAGE_BY_EXTENSION: Readonly<Record<string, string>> = {
  json: 'json', xml: 'xml', yaml: 'yaml', yml: 'yaml', toml: 'ini', ini: 'ini', js: 'javascript', mjs: 'javascript',
  cjs: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', php: 'php', py: 'python', rb: 'ruby', go: 'go',
  rs: 'rust', java: 'java', kt: 'kotlin', swift: 'swift', c: 'c', h: 'c', cpp: 'cpp', cs: 'csharp', css: 'css', scss: 'scss',
  less: 'less', sql: 'sql', sh: 'bash', bash: 'bash', zsh: 'bash', diff: 'diff', patch: 'diff', graphql: 'graphql',
  lua: 'lua', pl: 'perl', r: 'r',
};

/** Containers a browser plays in its own player; the server must serve them inline with their own type. */
const VIDEO_EXTENSIONS: ReadonlySet<string> = new Set(['mp4', 'm4v', 'webm', 'mov']);
const AUDIO_EXTENSIONS: ReadonlySet<string> = new Set(['mp3', 'm4a', 'wav', 'ogg', 'oga', 'opus', 'flac', 'aac']);

/** The highlighter language of a source file by its extension (`ts` → `typescript`), or `null` for another file. */
export const codeLanguageOfExtension = (extension: string): string | null => CODE_LANGUAGE_BY_EXTENSION[extension.toLowerCase()] ?? null;

/** Whose thumbnail is a document's first page: grid and table crop it from the top. */
export const isPageThumbnail = (file: Pick<FileView, 'family' | 'extension'>): boolean => {
  const extension = file.extension.toLowerCase();
  return file.family === 'PDF' || (OFFICE_PAGE_FAMILIES.has(file.family) && extension !== 'csv' && extension !== 'txt');
};

/**
 * What the preview shows. Only JPEG / PNG / GIF / WebP (or a rendition the server made: a thumbnail URL says it
 * exists) as `<img>`, PDF (or the PDF the server renders of an Office document) on canvases, Markdown as sanitised
 * markup or as its source, source files, TXT and CSV as text
 * nodes, MP4 / WebM / MP3 … in the browser's own player. An SVG is a picture only from the copy the server sanitised
 * (`hasSanitizedImage`), in an `<img>`: the uploaded bytes of an SVG, HTML and everything else never render in the
 * browser — icon, facts and Download only.
 */
export const filePreviewKind = (
  file: Pick<FileView, 'family' | 'extension' | 'thumbnailUrl' | 'hasPdfRendition' | 'hasSanitizedImage' | 'previewUrl'>
): FilePreviewKind => {
  const extension = file.extension.toLowerCase();
  const hasRendition = Boolean(file.thumbnailUrl);
  // a picture: the original only when the browser shows its type (a thumbnail never says so), else the server's preview
  if (file.family === 'IMAGE') return INLINE_IMAGE_EXTENSIONS.has(extension) || Boolean(file.previewUrl) ? 'image' : 'none';
  // a vector file is never its own preview and no thumbnail stands in for it: the server's sanitised copy, else its
  // raster preview
  if (file.family === 'VECTOR') return file.hasSanitizedImage === true ? 'sanitized-image' : file.previewUrl ? 'image' : 'none';
  // every page as a PDF beats the first page as a picture
  if (file.family !== 'PDF' && file.hasPdfRendition === true) return 'pdf-rendition';
  if (file.family !== 'PDF' && isPageThumbnail(file) && hasRendition) return 'image';
  if (file.family === 'PDF') return 'pdf';
  if (extension === 'csv') return 'csv';
  if (MARKDOWN_EXTENSIONS.has(extension)) return 'markdown';
  if (TEXT_EXTENSIONS.has(extension)) return 'text';
  if (codeLanguageOfExtension(extension) !== null) return 'code';
  if (VIDEO_EXTENSIONS.has(extension)) return 'video';
  if (AUDIO_EXTENSIONS.has(extension)) return 'audio';
  return 'none';
};

/** What the preview of a kind asks the release gate for: only pictures and PDFs are handed to the browser inline. */
export const filePreviewDispositionOf = (kind: FilePreviewKind): FileDownloadOptions['disposition'] =>
  kind === 'image' || kind === 'sanitized-image' || kind === 'pdf' || kind === 'pdf-rendition' ? 'inline' : 'attachment';

/**
 * The variant the preview of a kind asks for. A vector file is asked for as `SANITIZED_IMAGE` and as nothing else:
 * no path of the preview reaches its uploaded bytes.
 */
export const filePreviewVariantOf = (kind: FilePreviewKind): NonNullable<FileDownloadOptions['variant']> => {
  if (kind === 'pdf-rendition') return 'PDF_RENDITION';
  if (kind === 'sanitized-image') return 'SANITIZED_IMAGE';
  return 'PREVIEW';
};

/**
 * The picture a grid tile shows: the server's tile picture ({@link FileView.tileUrl}), else the thumbnail; null for
 * a folder or a file without either.
 */
export const fileTileUrlOf = (file: Pick<FileView, 'isFolder' | 'tileUrl' | 'thumbnailUrl'>): string | null =>
  file.isFolder ? null : (file.tileUrl ?? file.thumbnailUrl ?? null);

/** The sizes of a tile picture usable in `srcset`: a URL without white space or comma, a positive pixel size. */
const usableTileSourcesOf = (sources: readonly FileTileSource[] | null | undefined): FileTileSource[] =>
  (sources ?? []).filter(
    source => typeof source.url === 'string' && source.url !== '' && !/[\s,]/.test(source.url) && source.width > 0 && source.height > 0
  );

/**
 * The `srcset` of a grid tile ({@link FileView.tileSources}): `"<url> <width>w, …"`, smallest first, one URL per
 * width; null for a folder or fewer than two usable sizes (the tile then draws its one URL).
 */
export const fileTileSrcSetOf = (file: Pick<FileView, 'isFolder' | 'tileSources'>): string | null => {
  if (file.isFolder) return null;
  const byWidth = new Map<number, FileTileSource>();
  for (const source of usableTileSourcesOf(file.tileSources)) {
    const width = Math.round(source.width);
    if (!byWidth.has(width)) byWidth.set(width, source);
  }
  if (byWidth.size < 2) return null;
  return [...byWidth.entries()]
    .sort(([left], [right]) => left - right)
    .map(([width, source]) => `${source.url} ${String(width)}w`)
    .join(', ');
};

/**
 * How a grid tile draws its picture: `contain` (default) shows the whole picture, centred on the tile's ground, never
 * cut; `cover` fills the tile and cuts what does not fit (a page thumbnail keeps its top). FileManager `tileImageFit`,
 * FileCard `tileImageFit`, FileSearch `tileImageFit`; the media box carries it as `data-image-fit`.
 */
export type FileTileImageFit = 'contain' | 'cover';

/** The default of {@link FileTileImageFit}: the whole picture, never cropped. */
export const DEFAULT_FILE_TILE_IMAGE_FIT: FileTileImageFit = 'contain';

/**
 * The CSS custom property that sets the narrowest tile of the file grid ({@link FILE_TILE_GRID_CLASS}): a host beside
 * a wide side menu or navigator sets it lower (or higher) on the manager or any ancestor, e.g.
 * `--file-tile-min-width: 180px`; unset: {@link FILE_TILE_MIN_WIDTH_PX}.
 */
export const FILE_TILE_MIN_WIDTH_VARIABLE = '--file-tile-min-width';

/**
 * The default narrowest tile of the file grid in CSS pixels, the fallback of {@link FILE_TILE_MIN_WIDTH_VARIABLE}: the
 * grid fills its width with as many tiles as fit (two tiles from 412 px with the 12 px gap).
 */
export const FILE_TILE_MIN_WIDTH_PX = 200;

/**
 * The file grid (folders and files): as many columns of at least `var(--file-tile-min-width, 200px)` as the manager's
 * own width holds (`auto-fill`), never a tile wider than the grid; a wider list gets more tiles, not wider ones.
 */
export const FILE_TILE_GRID_CLASS = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--file-tile-min-width,200px)),1fr))] gap-3';

/** The shape of a tile's media box: a fixed aspect ratio (4:3), so a tile never turns into a flat strip. */
export const FILE_TILE_MEDIA_ASPECT_CLASS = 'aspect-[4/3]';

/** The `object-fit` classes of a tile picture for `fit`: `object-contain`, or `object-cover` (a page thumbnail `object-top`). */
export const fileTileImageClassOf = (file: Pick<FileView, 'family' | 'extension'>, fit: FileTileImageFit = DEFAULT_FILE_TILE_IMAGE_FIT): string =>
  fit === 'cover' ? (isPageThumbnail(file) ? 'object-cover object-top' : 'object-cover') : 'object-contain';

/**
 * The `sizes` of a grid tile of `cellWidth` x `cellHeight` CSS pixels: the width its picture is drawn at, e.g.
 * `"401px"`. `contain` (default): the picture fits the cell, so a picture taller than the cell's shape is drawn narrower
 * than the cell (its height fills the cell); `cover`: a picture wider than the cell's shape overflows it (its height
 * fills the cell). Null while the cell is not measured or the file has no usable sizes.
 */
export const fileTileSizesOf = (
  file: Pick<FileView, 'tileSources'>,
  cellWidth: number,
  cellHeight: number,
  fit: FileTileImageFit = DEFAULT_FILE_TILE_IMAGE_FIT
): string | null => {
  if (!(cellWidth > 0) || !(cellHeight > 0)) return null;
  const largest = usableTileSourcesOf(file.tileSources).reduce<FileTileSource | null>((found, source) => (found === null || source.width > found.width ? source : found), null);
  if (largest === null) return null;
  const widthAtCellHeight = cellHeight * (largest.width / largest.height);
  const drawnWidth = fit === 'cover' ? Math.max(cellWidth, widthAtCellHeight) : Math.min(cellWidth, widthAtCellHeight);
  return `${String(Math.ceil(drawnWidth))}px`;
};

/** The picture of a small slot (a picker row): the thumbnail, else the server's tile picture. */
export const fileThumbnailUrlOf = (file: Pick<FileView, 'isFolder' | 'tileUrl' | 'thumbnailUrl'>): string | null =>
  file.isFolder ? null : (file.thumbnailUrl ?? file.tileUrl ?? null);

/** The most lines of {@link FileView.previewExcerpt} a tile draws. */
export const FILE_TILE_EXCERPT_MAX_LINES = 8;

/** The most characters of {@link FileView.previewExcerpt} a tile draws. */
export const FILE_TILE_EXCERPT_MAX_CHARACTERS = 600;

/**
 * The text a grid tile draws instead of a picture ({@link FileView.previewExcerpt}): null for a folder, a file with a
 * tile picture (a picture wins) and an excerpt of white space only; else the excerpt without trailing blank lines, cut
 * to {@link FILE_TILE_EXCERPT_MAX_LINES} lines and {@link FILE_TILE_EXCERPT_MAX_CHARACTERS} characters. Plain text: the
 * tile puts it into a `<pre>` as a text node.
 */
export const fileTileExcerptOf = (file: Pick<FileView, 'isFolder' | 'tileUrl' | 'thumbnailUrl' | 'previewExcerpt'>): string | null => {
  if (file.isFolder || fileTileUrlOf(file) !== null || typeof file.previewExcerpt !== 'string') return null;
  const lines = file.previewExcerpt.replace(/\r\n?/g, '\n').split('\n').slice(0, FILE_TILE_EXCERPT_MAX_LINES);
  const excerpt = Array.from(lines.join('\n').replace(/\s+$/u, '')).slice(0, FILE_TILE_EXCERPT_MAX_CHARACTERS).join('');
  return excerpt.trim() === '' ? null : excerpt;
};

/**
 * The URL the preview of a picture shows without asking `getDownload`: the server's large preview of an image
 * ({@link FileView.previewUrl}); null when the preview fetches its content (the original, a sanitised copy, a PDF).
 */
export const filePreviewDirectUrlOf = (file: Pick<FileView, 'previewUrl'>, kind: FilePreviewKind): string | null =>
  kind === 'image' && file.previewUrl ? file.previewUrl : null;

/** The kinds whose content is read as text (`fetch`), never handed to the browser as a document. */
export const isTextPreviewKind = (kind: FilePreviewKind): boolean => kind === 'markdown' || kind === 'code' || kind === 'text' || kind === 'csv';

/** `Budget 2026.xlsx` → `Budget 2026` (the editable part; the extension stays read-only). */
export const fileNameStem = (name: string, extension: string): string => {
  const suffix = `.${extension}`;
  return extension && name.toLowerCase().endsWith(suffix.toLowerCase()) ? name.slice(0, -suffix.length) : name;
};

/** The extension of a file name, lower case without the dot (`''` without one). */
export const extensionOf = (fileName: string): string => {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 && dot < fileName.length - 1 ? fileName.slice(dot + 1).toLowerCase() : '';
};

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** `1536` → `1.5 KB`, binary steps (1 KB = 1024 B). */
/**
 * A person with the account they acted for, as the drawer, the table and the cards draw it: `Jane (on behalf: Acme)`;
 * the name alone without an on-behalf account; null without a name.
 */
export const personWithOnBehalfOf = (name: string | null | undefined, onBehalfOf: string | null | undefined, t: TranslateFn): string | null =>
  name ? (onBehalfOf ? `${name} ${t('(on behalf: %name%)', { replacements: { name: onBehalfOf } })}` : name) : null;

/** The size of a file as the manager draws it: “—” for a file without a size of its own (`hasNoSize`). */
export const fileSizeLabelOf = (file: Pick<FileView, 'sizeBytes' | 'hasNoSize'>): string => (file.hasNoSize ? '—' : formatBytes(file.sizeBytes));

export const formatBytes = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return '—';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${formatUiNumber(value, { maximumFractionDigits: digits, minimumFractionDigits: 0 })} ${BYTE_UNITS[unit]}`;
};

const folderKey = (id: FileItemId | null): string | null => (id === null ? null : String(id));

/** The folder and every folder below it (a folder move must not land inside its own subtree); ids as text. */
export const folderSubtreeIds = (folders: readonly FolderView[], rootId: FileItemId): Set<string> => {
  const ids = new Set<string>([String(rootId)]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const folder of folders) {
      const parent = folderKey(folder.parentId);
      if (parent !== null && ids.has(parent) && !ids.has(String(folder.id))) {
        ids.add(String(folder.id));
        grew = true;
      }
    }
  }
  return ids;
};

/** Root → … → the folder (the breadcrumb trail); `[]` for the root or an unknown id. */
export const folderPath = (folders: readonly FolderView[], folderId: FileItemId | null): FolderView[] => {
  const byId = new Map(folders.map(folder => [String(folder.id), folder]));
  const path: FolderView[] = [];
  const seen = new Set<string>();
  let current = folderId === null ? undefined : byId.get(String(folderId));
  while (current && !seen.has(String(current.id))) {
    seen.add(String(current.id));
    path.unshift(current);
    current = current.parentId === null ? undefined : byId.get(String(current.parentId));
  }
  return path;
};

/** Default maximum folder depth (the manager's `maxFolderDepth` prop overrides it). */
export const MAX_FOLDER_DEPTH = 8;

/** Depth of a folder (top level = 1, root = 0). */
export const folderDepth = (folders: readonly FolderView[], folderId: FileItemId | null): number => folderPath(folders, folderId).length;

/** Height of a folder's subtree (a leaf = 1): a moved folder takes all of it along. */
export const folderSubtreeHeight = (folders: readonly FolderView[], folderId: FileItemId): number => {
  const children = folders.filter(folder => sameFileId(folder.parentId, folderId));
  return 1 + children.reduce((height, child) => Math.max(height, folderSubtreeHeight(folders, child.id)), 0);
};
