import {
  Cloud,
  Folder,
  FolderSymlink,
  Globe,
  Handshake,
  HardDrive,
  Inbox,
  Layers,
  Library,
  Lock,
  User,
  UsersRound,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

import { cn } from '../primitives/cn.ts';
import { defaultFileAreaTileToneOf, type FileAreaTileKind, type FileAreaTileTone } from './fileAreaHead.ts';

const TILE_ICONS: Readonly<Partial<Record<FileAreaTileKind, typeof Folder>>> = {
  library: Library,
  personal: User,
  team: UsersRound,
  sharedDrive: UsersRound,
  world: Globe,
  internal: Lock,
  shared: Handshake,
  campaign: Layers,
  folder: Folder,
  unassigned: Inbox,
  sharedFolder: FolderSymlink,
  myDrive: HardDrive,
  drive: HardDrive,
  connection: Cloud,
  area: HardDrive,
};

/** The fill and ink of each tone: the host's surface roles. */
const TONE_CLASS: Readonly<Record<FileAreaTileTone, string>> = {
  brand: 'bg-surface-brand text-brand-ink',
  highlight: 'bg-surface-highlight text-surface-highlight-foreground',
  warm: 'bg-surface-warm text-foreground',
  ink: 'bg-nav-active text-nav-active-icon',
  mute: 'bg-tint text-muted-foreground',
  drive: 'bg-card text-foreground ring-1 ring-border',
};

export interface FileAreaTileProps {
  kind?: FileAreaTileKind | null;
  /** Default `defaultFileAreaTileToneOf(kind)`. */
  tone?: FileAreaTileTone | null;
  /** An own icon instead of the kind's. */
  icon?: ReactNode;
  /** A small mark bottom right (the provider's logo of a connected drive). */
  badge?: ReactNode;
  /** Edge length in px (default 48; 40 in a navigator or a dialog). */
  size?: number;
  className?: string;
}

/**
 * The type tile of a file area (boards DS-10 / DS-12 / DS-26): a square with 30 % corners in the tone of its kind
 * (`--surface-brand`, `--surface-highlight`, `--surface-warm`, `--nav-active`, `--tint`), the kind's icon at 46 % of the
 * edge; a connected drive on the card with an edge and its provider's logo bottom right. Decorative.
 */
export const FileAreaTile = ({ kind, tone, icon, badge, size = 48, className }: FileAreaTileProps) => {
  const Icon = TILE_ICONS[kind ?? 'area'] ?? HardDrive;
  const resolvedTone = tone ?? defaultFileAreaTileToneOf(kind);
  const style = { '--tile-size': `${size}px` } as CSSProperties;
  const tile = (
    <span
      aria-hidden
      data-slot="file-area-tile"
      data-tone={resolvedTone}
      style={style}
      className={cn(
        'inline-flex size-(--tile-size) shrink-0 items-center justify-center rounded-[calc(var(--tile-size)*0.3)] [&_svg]:size-[calc(var(--tile-size)*0.46)]',
        TONE_CLASS[resolvedTone],
        !badge && className
      )}
    >
      {icon ?? <Icon strokeWidth={2} />}
    </span>
  );
  if (!badge) return tile;
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {tile}
      <span
        aria-hidden
        className="absolute -right-1 -bottom-1 inline-flex size-[22px] items-center justify-center rounded-[7px] bg-card shadow-(--surface-shadow-raised) ring-1 ring-border [&_svg]:size-3.5"
      >
        {badge}
      </span>
    </span>
  );
};
