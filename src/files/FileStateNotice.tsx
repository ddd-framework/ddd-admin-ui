import { LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../primitives/cn.ts';

/** The tone of a state's icon square: brand (an empty folder), highlight, warning, error, mute (no results, no access). */
export type FileStateNoticeTone = 'brand' | 'highlight' | 'warning' | 'error' | 'mute';

const TONE_CLASS: Readonly<Record<FileStateNoticeTone, string>> = {
  brand: 'bg-surface-brand text-brand-ink',
  highlight: 'bg-surface-highlight text-surface-highlight-foreground',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-destructive-soft text-destructive',
  mute: 'bg-tint text-muted-foreground',
};

export interface FileStateNoticeProps {
  tone?: FileStateNoticeTone;
  /** A lucide icon (drawn at 28 px in a 64 px square). */
  icon: ReactNode;
  title: ReactNode;
  /** One or two sentences: the cause and what is kept. */
  description?: ReactNode;
  /** The next steps (at most one CTA, the others flat). */
  actions?: ReactNode;
  /** Below the actions (a short list of what still works). */
  children?: ReactNode;
  /** `alert` for an error the reader should hear at once. */
  role?: 'alert' | 'status';
  className?: string;
}

/**
 * A state inside the list card (board RB DS-22): the cause in one sentence and the next step. An icon square in the
 * state's tone (64 px, 20 px corners), a display title, the text (13.5 px, muted, at most 460 px wide), the actions.
 * Head, navigator and toolbar stay where they are.
 */
export const FileStateNotice = ({ tone = 'mute', icon, title, description, actions, children, role, className }: FileStateNoticeProps) => (
  <div data-slot="file-state-notice" role={role} className={cn('flex flex-col items-center gap-2.5 px-7 pt-[34px] pb-[30px] text-center', className)}>
    <span aria-hidden className={cn('mb-1 inline-flex size-16 items-center justify-center rounded-[20px] [&_svg]:size-7', TONE_CLASS[tone])}>
      {icon}
    </span>
    <h2 className="type-display text-[19px] leading-[25px] tracking-[-0.015em]">{title}</h2>
    {description && <p className="max-w-[460px] text-[13.5px] leading-5 font-normal text-muted-foreground">{description}</p>}
    {actions && <div className="mt-2 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    {children}
  </div>
);

export interface FileListLoadingProps {
  /** The line above the rows (`Loading “Templates” from Google Drive …`); absent: rows only. */
  label?: ReactNode;
  /** Default 5. */
  rows?: number;
}

const SKELETON_WIDTHS = [180, 240, 150, 260, 200] as const;

/** The loading state of a file list (DS-22): a short line with a spinner, then skeleton rows of 44 px. */
export const FileListLoading = ({ label, rows = 5 }: FileListLoadingProps) => (
  <div data-slot="file-list-loading" aria-busy="true" className="w-full self-start px-1 pt-1">
    {label && (
      <div role="status" className="flex items-center gap-2 p-2.5 text-[13px] text-muted-foreground">
        <LoaderCircle aria-hidden className="size-3.5 animate-spin text-brand-ink motion-reduce:animate-none" />
        {label}
      </div>
    )}
    {Array.from({ length: rows }, (_, index) => (
      // skeleton rows have no identity
      // biome-ignore lint/suspicious/noArrayIndexKey: see above
      <div key={index} aria-hidden className="flex h-11 items-center gap-3 border-b px-2.5">
        <span className="size-5 rounded-md bg-tint-strong" />
        <span className="h-3 rounded-[7px] bg-tint-strong" style={{ width: SKELETON_WIDTHS[index % SKELETON_WIDTHS.length] }} />
        <span className="flex-1" />
        <span className="h-3 w-[60px] rounded-[7px] bg-tint-strong" />
        <span className="h-3 w-24 rounded-[7px] bg-tint-strong" />
      </div>
    ))}
  </div>
);
