'use client';

import type { ReactNode } from 'react';

import { Eyebrow } from '../primitives/eyebrow.tsx';
import { cn } from '../primitives/cn.ts';
import { isInlineDescription } from '../primitives/descriptionContent.ts';
import { useResolvedEyebrow } from './pageHeaderLook.tsx';

/**
 * The one page inset: 16 px on a phone, 24 px from `sm`, 32 px from `lg`; 16 / 24 / 32 px top
 * and bottom. The shell's padded column (`[data-page-shell]`) and every full-height frame (`PageFrame`, the list page)
 * use it, so a title, a card edge and the page's right edge sit on the same lines on every screen.
 */
export const PAGE_INSET_CLASS = 'px-4 py-4 sm:px-6 md:py-6 lg:px-8 lg:py-8';

/** The tinted panel of a hero header (`tone`); `none` draws the hero straight on the page background. */
export type PageHeaderTone = 'none' | 'brand' | 'highlight' | 'warm';

const TONE_CLASS: Record<PageHeaderTone, string> = {
  none: '',
  brand: 'rounded-(--surface-radius) bg-surface-brand px-6 py-6 md:px-8',
  highlight: 'rounded-(--surface-radius) bg-surface-highlight px-6 py-6 md:px-8',
  warm: 'rounded-(--surface-radius) bg-surface-warm px-6 py-6 md:px-8',
};

export interface PageHeaderProps {
  /** The page title; a two-tone title wraps its brand part in `<em>` (`Good <em>morning</em>`). */
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned actions (one primary at most); in the hero variant they sit under the description. */
  actions?: ReactNode;
  /** Before the title (an icon). A back link belongs to a detail or form header (`EntityDetailShell`, `FormHeader`). */
  leading?: ReactNode;
  /**
   * The small line over the title (`Eyebrow`): a string or node. `undefined` takes the default of the nearest
   * `PageHeaderLookProvider` (e.g. the navigation group), `null` shows none.
   */
  eyebrow?: ReactNode | null;
  /** `center` puts title and description on the page's centre line (dashboards and settings pages). */
  align?: 'start' | 'center';
  /**
   * `hero`: the stage of a start or landing page — a larger title, the actions under the description, room for a
   * `decoration` beside it. Lists and details keep `default`.
   */
  variant?: 'default' | 'hero';
  /** Hero only: a tinted panel behind the header (`none` by default). */
  tone?: PageHeaderTone;
  /** Hero only: drawn behind and beside the text (shapes, a sticker), positioned by the host, hidden from readers. */
  decoration?: ReactNode;
  /** Hero only: under the actions (key figures of the page). */
  footer?: ReactNode;
  className?: string;
}

const Description = ({ description, hero }: { description: ReactNode; hero: boolean }) => {
  const className = cn('text-muted-foreground', hero ? 'mt-2.5 text-base leading-6' : 'mt-1.5 text-sm');
  return isInlineDescription(description) ? <p className={className}>{description}</p> : <div className={className}>{description}</div>;
};

/**
 * Title block of every page that is not an entity detail or form (no panel, fluid page-title size in the display
 * type, the `<em>` part in the brand ink, an optional eyebrow). List pages (`EntityListPage`) and full-height frames
 * (`PageFrame`) render this same block, so the header is identical everywhere: same size, same position, 24 px to the
 * first card. The `hero` variant is the stage of a start page.
 */
export const PageHeader = ({
  title,
  description,
  actions,
  leading,
  eyebrow,
  align = 'start',
  variant = 'default',
  tone = 'none',
  decoration,
  footer,
  className,
}: PageHeaderProps) => {
  const shownEyebrow = useResolvedEyebrow(eyebrow);
  const eyebrowNode = shownEyebrow ? <Eyebrow className="mb-1.5">{shownEyebrow}</Eyebrow> : null;

  if (variant === 'hero') {
    return (
      <div data-page-header="hero" className={cn('relative mb-6', TONE_CLASS[tone], className)}>
        {decoration && (
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-visible">
            {decoration}
          </div>
        )}
        <div className="relative z-[1] flex min-w-0 items-start gap-3">
          {leading}
          <div className="min-w-0 max-w-3xl">
            {eyebrowNode && <div className="mb-1">{eyebrowNode}</div>}
            <h1 className="type-display text-title-hero tracking-tight break-words">{title}</h1>
            {description && <Description description={description} hero />}
            {actions && <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">{actions}</div>}
          </div>
        </div>
        {footer && <div className="relative z-[1] mt-6">{footer}</div>}
      </div>
    );
  }

  return (
    <div
      data-page-header=""
      className={cn(
        'mb-6 flex flex-col gap-4 md:flex-row',
        // with an eyebrow the title block is taller: the actions line up with its last line
        eyebrowNode ? 'md:items-end' : 'md:items-center',
        align === 'center' ? 'items-center text-center md:flex-col md:items-center' : 'items-start justify-between',
        className
      )}
    >
      <div className={cn('flex min-w-0 items-center gap-3', align === 'start' && 'md:flex-1')}>
        {leading}
        <div className="min-w-0">
          {eyebrowNode}
          <h1 className="type-display text-title-page tracking-tight break-words">{title}</h1>
          {description && <Description description={description} hero={false} />}
        </div>
      </div>
      {actions && (
        <div
          className={cn(
            'flex w-full flex-wrap items-center gap-2 md:w-auto',
            align === 'center' ? 'justify-center' : 'md:justify-end'
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
};
