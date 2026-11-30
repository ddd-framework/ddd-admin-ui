import type { ReactNode } from 'react';

import { cn } from './cn.ts';

export interface EmptyStateProps {
  /** One short headline ("No campaigns yet"). */
  title?: ReactNode;
  /** One sentence under it (what to do next). */
  description?: ReactNode;
  /** A lucide icon: drawn on the organic brand shape. */
  icon?: ReactNode;
  /** At most one call to action (and an outlined second one). */
  action?: ReactNode;
  /** `error`: the description in the destructive text colour, `role="alert"`. */
  tone?: 'default' | 'error';
  className?: string;
}

/**
 * An empty, first-use or error state of a page or a card: the icon on an organic shape (`--surface-brand`), a display
 * headline, one sentence, one action. Lists use it through `EntityListEmpty`.
 */
export const EmptyState = ({ title, description, icon, action, tone = 'default', className }: EmptyStateProps) => (
  <div
    data-slot="empty-state"
    role={tone === 'error' ? 'alert' : undefined}
    className={cn('flex flex-col items-center px-4 py-14 text-center', className)}
  >
    {icon && (
      <div
        aria-hidden
        className={cn(
          'mb-4 flex size-16 items-center justify-center rounded-[58%_42%_52%_48%/46%_54%_46%_54%] [&_svg]:size-7',
          tone === 'error' ? 'bg-destructive/10 text-destructive' : 'bg-surface-brand text-surface-brand-foreground'
        )}
      >
        {icon}
      </div>
    )}
    {title && <p className="type-display text-title-card tracking-tight">{title}</p>}
    {description && (
      <p className={cn('max-w-md text-[13px] text-muted-foreground', title && 'mt-1.5', tone === 'error' && 'text-destructive')}>
        {description}
      </p>
    )}
    {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
  </div>
);
