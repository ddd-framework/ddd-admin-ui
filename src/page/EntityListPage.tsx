import type { ReactNode } from 'react';

import { PageFrame } from './PageFrame.tsx';
import { EntityListCard } from '../list/EntityListCard.tsx';

export interface EntityListPageProps {
  /** The page title; a two-tone title wraps its brand part in `<em>` (then pass `label`). */
  title: ReactNode;
  /** Accessible name of the list card; defaults to `title` when that is a string. */
  label?: string;
  /** The small line over the title; `undefined`: the `PageHeaderLookProvider` default, `null`: none. */
  eyebrow?: ReactNode | null;
  description?: ReactNode;
  /** Page actions at the right edge of the header (one primary at most). */
  headerActions?: ReactNode;
  /** Before the title (an icon, a back link). */
  headerLeading?: ReactNode;
  /** Under the title row (summary tiles, a warning). */
  belowHeader?: ReactNode;
  /** The list card's fixed chrome, usually an `EntityListToolbar`. */
  toolbar?: ReactNode;
  /** A background refetch is in flight: a thin sweeping bar over the toolbar's bottom rule; rows stay mounted. */
  isRefetching?: boolean;
  /** The list body, usually an `EntityListTable`. */
  children: ReactNode;
  /** Drawn as a specimen inside another page (see `PageFrame.asSpecimen`): no `data-page-frame`, no full-height frame. */
  asSpecimen?: boolean;
  /**
   * The old full-height frame (`PageFrame fill`): from `md` the card takes the room the header leaves and the list
   * scrolls inside it. Default: the list flows in the page scroll.
   */
  fill?: boolean;
  className?: string;
}

/**
 * A full list page in the clouds look: a `PageFrame` — the standard `PageHeader`
 * (title, description, actions on the clouds, no panel) at the standard page inset — then the `EntityListCard`
 * (toolbar, then the table or card grid). Full content width. The list flows in the page scroll: header and filters
 * scroll away, the infinite-scroll tail watches the viewport. `fill` keeps the old full-height card (the body scrolling
 * inside it from `md`).
 */
export const EntityListPage = ({
  title,
  label,
  eyebrow,
  description,
  headerActions,
  headerLeading,
  belowHeader,
  toolbar,
  isRefetching = false,
  children,
  asSpecimen,
  fill = false,
  className,
}: EntityListPageProps) => (
  <PageFrame
    asSpecimen={asSpecimen}
    fill={fill}
    title={title}
    eyebrow={eyebrow}
    description={description}
    actions={headerActions}
    leading={headerLeading}
    belowHeader={belowHeader}
  >
    <EntityListCard
      label={label ?? (typeof title === 'string' ? title : undefined)}
      toolbar={toolbar}
      isRefetching={isRefetching}
      pageScroll={!asSpecimen}
      fill={fill}
      className={className}
    >
      {children}
    </EntityListCard>
  </PageFrame>
);
