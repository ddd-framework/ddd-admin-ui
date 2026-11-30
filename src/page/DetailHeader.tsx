'use client';

import type { ReactNode } from 'react';

import { Eyebrow } from '../primitives/eyebrow.tsx';
import { FormActionsSlot, Skeleton } from '../primitives/index.ts';
import { cn } from '../primitives/cn.ts';
import { isInlineDescription } from '../primitives/descriptionContent.ts';
import { usePageHeaderLook, useResolvedEyebrow } from './pageHeaderLook.tsx';

export interface DetailHeaderProps {
  /** The ghost back button (left column). */
  back?: ReactNode;
  title: ReactNode;
  /**
   * The small line over the title (the entity kind, its World). `undefined` takes the default of the nearest
   * `PageHeaderLookProvider`, `null` shows none.
   */
  eyebrow?: ReactNode | null;
  /**
   * `center`: title on the page's centre line between two equal side columns; `start`: title left beside the back
   * button. Default: the nearest `PageHeaderLookProvider`'s `detailAlign`, else `center`.
   */
  align?: 'center' | 'start';
  /** One muted line under the title. */
  description?: ReactNode;
  /** Right column: the stacked `EntityMetadata` block, then the page actions. */
  aside?: ReactNode;
  /** A skeleton title while the entity loads (the aside is hidden). */
  isLoading?: boolean;
  /**
   * A sub-entity or sub-form inside another entity's detail shell (a team in a world, a track in an account): the
   * title is an `h2` in the section size — the page keeps one `h1` and the outer header stays the dominant one.
   */
  nested?: boolean;
  /**
   * A `FormActionsSlot` at the end of the right column: the actions of the form below move up into the header (needs
   * a `FormActionsSlotProvider` around header and form; `EntityDetailShell formActionsSlot` brings one).
   */
  formActionsSlot?: boolean;
  className?: string;
}

/**
 * The header of every entity detail and form page: back left, the title centred, metadata
 * and actions right. Two equal side columns keep the title on the page's centre line whatever the actions' width;
 * stacked (back, title, aside) below `md`. `EntityDetailShell` and `FormHeader` both draw it, so a create page and the
 * entity's detail page have the same header.
 */
export const DetailHeader = ({
  back,
  title,
  eyebrow,
  align,
  description,
  aside,
  isLoading = false,
  nested = false,
  formActionsSlot = false,
  className,
}: DetailHeaderProps) => {
  const Heading = nested ? 'h2' : 'h1';
  const look = usePageHeaderLook();
  const shownEyebrow = useResolvedEyebrow(eyebrow);
  const start = (align ?? look.detailAlign ?? 'center') === 'start';
  if (start) {
    return (
      <header data-detail-header="start" className={cn('mb-6 flex flex-col gap-3 md:flex-row md:items-start md:gap-4', className)}>
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {back && <div className={cn('shrink-0', shownEyebrow && !nested ? 'md:mt-6' : 'md:mt-1')}>{back}</div>}
          {isLoading ? (
            <div className="flex min-w-0 flex-col gap-2" aria-busy>
              <Skeleton className={cn('w-64 max-w-full', nested ? 'h-7' : 'h-9')} />
              <Skeleton className="h-4 w-40 max-w-full" />
              <span className="sr-only">Loading…</span>
            </div>
          ) : (
            <div className="min-w-0">
              {shownEyebrow && !nested && <Eyebrow className="mb-1.5">{shownEyebrow}</Eyebrow>}
              <Heading className={cn('type-display tracking-tight break-words', nested ? 'text-title-section' : 'text-title-page')}>{title}</Heading>
              {description &&
                (isInlineDescription(description) ? (
                  <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                ) : (
                  <div className="mt-1.5 text-sm text-muted-foreground">{description}</div>
                ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3 md:justify-end">
          {!isLoading && aside}
          {formActionsSlot && <FormActionsSlot />}
        </div>
      </header>
    );
  }
  return (
  <header className={cn('mb-6 flex flex-col gap-3 md:flex-row md:items-center md:gap-4', className)}>
    <div className="flex items-center md:flex-1 md:basis-0">{back}</div>
    {isLoading ? (
      <div className="flex min-w-0 flex-col items-center gap-2 md:max-w-[60%]" aria-busy>
        <Skeleton className={cn('w-64 max-w-full', nested ? 'h-7' : 'h-9')} />
        <Skeleton className="h-4 w-40 max-w-full" />
        <span className="sr-only">Loading…</span>
      </div>
    ) : (
      <div className="min-w-0 text-center md:max-w-[60%]">
        {shownEyebrow && !nested && <Eyebrow className="mb-1.5 justify-center">{shownEyebrow}</Eyebrow>}
        <Heading
          className={cn('type-display truncate tracking-tight', nested ? 'text-title-section' : 'text-title-page')}
        >
          {title}
        </Heading>
        {description &&
          (isInlineDescription(description) ? (
            <p className="mt-1.5 truncate text-sm text-muted-foreground">{description}</p>
          ) : (
            <div className="mt-1.5 truncate text-sm text-muted-foreground">{description}</div>
          ))}
      </div>
    )}
    <div className="flex flex-wrap items-center justify-center gap-3 md:flex-1 md:basis-0 md:justify-end">
      {!isLoading && aside}
      {formActionsSlot && <FormActionsSlot />}
    </div>
  </header>
  );
};
