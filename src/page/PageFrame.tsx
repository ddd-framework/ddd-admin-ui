import type { ReactNode } from 'react';

import { cn } from '../primitives/cn.ts';
import { PAGE_INSET_CLASS, PageHeader } from './PageHeader.tsx';

export interface PageFrameProps {
  /** The page title; a two-tone title wraps its brand part in `<em>`. */
  title: ReactNode;
  /** The small line over the title; `undefined`: the `PageHeaderLookProvider` default, `null`: none. */
  eyebrow?: ReactNode | null;
  description?: ReactNode;
  /** Right-aligned page actions (one primary at most). */
  actions?: ReactNode;
  /** Before the title (an icon). */
  leading?: ReactNode;
  /** Under the header, before the body (summary tiles, a warning). */
  belowHeader?: ReactNode;
  /** The body: flows in the page scroll; with `fill` it fills the room the header leaves from `md` (a chat, a map). */
  children: ReactNode;
  /**
   * A full-height tool (chat center, map, canvas): from `md` exactly the room the chrome leaves (`100dvh - --nav-h`),
   * the body fills it and scrolls inside its card; the root carries `data-page-fill`. Default: the frame grows with its
   * content and the window scrolls (header and filters scroll away).
   */
  fill?: boolean;
  /** Minimum frame height from `md` (Tailwind class) with `fill`, default `md:min-h-[520px]`. */
  minHeightClassName?: string;
  /**
   * Drawn as a specimen inside another page (a showcase, a preview): no `data-page-frame` (the host shell's rules for a
   * real page frame stay out) and no full-height frame.
   */
  asSpecimen?: boolean;
  className?: string;
}

/**
 * A page frame: header at the page inset, then the body. By default the body flows in the page scroll (a list, a file
 * area: header and filters scroll away, the window scrolls). `fill`: from `md` exactly the room the chrome leaves
 * (`100dvh - --nav-h`), the body fills it and scrolls inside its card — only for full-height tools (chat center, map,
 * canvas); the root then carries `data-page-fill`. Same inset and the same `PageHeader` as every other page — the title
 * sits where it sits on a form or dashboard. The root is `[data-page-frame]`: the shell's padded column steps aside for
 * it. `asSpecimen` wins over `fill`.
 */
export const PageFrame = ({
  title,
  eyebrow,
  description,
  actions,
  leading,
  belowHeader,
  children,
  fill = false,
  minHeightClassName = 'md:min-h-[520px]',
  asSpecimen = false,
  className,
}: PageFrameProps) => {
  const filling = fill && !asSpecimen;
  return (
    <div
      data-page-frame={asSpecimen ? undefined : ''}
      data-page-fill={filling ? '' : undefined}
      className={cn('flex flex-col', filling && cn('md:h-[calc(100dvh_-_var(--nav-h))]', minHeightClassName))}
    >
      <div className={cn('flex flex-col', filling && 'md:min-h-0 md:flex-1', PAGE_INSET_CLASS, className)}>
        <PageHeader title={title} eyebrow={eyebrow} description={description} actions={actions} leading={leading} className="shrink-0" />
        {belowHeader && <div className="-mt-3 mb-6 shrink-0 empty:hidden">{belowHeader}</div>}
        <div className={cn('flex flex-col', filling && 'md:min-h-0 md:flex-1')}>{children}</div>
      </div>
    </div>
  );
};
