import { Fragment, type ReactNode } from 'react';

import { Eyebrow } from '../primitives/eyebrow.tsx';
import { cn } from '../primitives/cn.ts';
import type { FileAreaTileView } from './fileAreaHead.ts';
import { FileAreaTile } from './FileAreaTile.tsx';

export interface FileAreaHeaderProps {
  tile?: FileAreaTileView | null;
  /** The small line over the title (`Drive · Library`); `null` / absent: none. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Badges after the title. */
  chips?: ReactNode;
  /** The facts line, joined by dots. */
  facts?: readonly ReactNode[];
  /** The area's main actions, right of the title (`New folder`, `Upload files`). */
  actions?: ReactNode;
  /** Small actions right of the facts (glass pills, an icon button for the settings). */
  areaActions?: ReactNode;
  /** The path row: the crumbs. */
  path?: ReactNode;
  /** Right of the path: the usage meter or a note (`Live from Google Drive · as of 09:41`). */
  meta?: ReactNode;
  /**
   * While a search is open: the title row only (no facts, area actions, path or usage), and below `sm` without the
   * main actions, so that the search field and the first hits stand on the first screen.
   */
  collapsed?: boolean;
  className?: string;
}

/**
 * The head of an open file area (boards DS-10 / DS-12): no bar and no card, it stands on the page ground. Row 1:
 * the type tile (48 px), the eyebrow over the title (`--font-display`, 28 / 34) and its chips, the main actions right.
 * Row 2: one facts line (13 px, muted, dots between, bold values) and the area's small actions. Row 3: the path as pill
 * crumbs and the usage right. Every part is optional but the title. On a narrow column (below about 16rem left for the
 * title or the facts) the actions wrap below their row; the title stays one line and truncates with an ellipsis. On a
 * phone the path shows its last two crumbs on one line and the usage drops below it.
 */
export const FileAreaHeader = ({ tile, eyebrow, title, chips, facts = [], actions, areaActions, path, meta, collapsed = false, className }: FileAreaHeaderProps) => {
  const shownFacts = facts.filter(fact => fact !== null && fact !== undefined && fact !== false && fact !== '');
  return (
    <header data-slot="file-area-header" data-collapsed={collapsed ? '' : undefined} className={cn('flex min-w-0 flex-col gap-2.5 pt-1 pb-0.5', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-3">
        {/* the title keeps 16rem before the actions share its row: narrower, the actions wrap below and the title
            truncates instead of being squeezed to nothing */}
        <div className="flex min-w-0 grow basis-64 items-center gap-3.5">
          {tile && <FileAreaTile kind={tile.kind} tone={tile.tone} icon={tile.icon} badge={tile.badge} />}
          <div className="flex min-w-0 flex-1 flex-col">
            {eyebrow !== undefined && eyebrow !== null && <Eyebrow className="text-[11.5px] tracking-[0.12em]">{eyebrow}</Eyebrow>}
            <div className="mt-[3px] flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="type-display min-w-0 truncate text-[28px] leading-[34px] tracking-[-0.025em]">{title}</h1>
              {chips}
            </div>
          </div>
        </div>
        {/* at most the row's width: on a narrow screen the buttons wrap instead of widening the page */}
        {actions && <div className={cn('flex max-w-full min-w-0 shrink-0 flex-wrap items-center gap-2', collapsed && 'max-sm:hidden')}>{actions}</div>}
      </div>
      {!collapsed && (shownFacts.length > 0 || areaActions) && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-2">
          <p className="flex min-h-8 min-w-0 grow basis-64 flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">
            {shownFacts.map((fact, index) => (
              // facts are a static list per render: their position is their identity
              // biome-ignore lint/suspicious/noArrayIndexKey: see above
              <Fragment key={index}>
                {index > 0 && <span aria-hidden className="size-[3px] shrink-0 rounded-full bg-current opacity-50" />}
                <span className="inline-flex min-w-0 items-center gap-1.5">{fact}</span>
              </Fragment>
            ))}
          </p>
          {areaActions && <div className="flex max-w-full min-w-0 shrink-0 flex-wrap items-center gap-2">{areaActions}</div>}
        </div>
      )}
      {!collapsed && (path || meta) && (
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 max-sm:basis-full">{path}</div>
          {meta && <div className="flex shrink-0 items-center">{meta}</div>}
        </div>
      )}
    </header>
  );
};
