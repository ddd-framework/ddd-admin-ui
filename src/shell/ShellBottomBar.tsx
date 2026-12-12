'use client';

import { Menu } from 'lucide-react';
import type { ReactNode, Ref } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { cn } from '../primitives/cn.ts';
import type { ShellMenuTriggerProps } from './ShellMobileMenu.tsx';

export interface ShellMenuPillProps {
  /** The menu is open (`aria-expanded`). */
  open: boolean;
  /** Opens or closes the menu. */
  onToggle: () => void;
  /** The menu's attributes and the ref the focus returns to (`AppShell` passes them). */
  triggerProps?: ShellMenuTriggerProps;
  /** The visible text (default the text key `Menu`, context `menu-button`); below 360 px only the icon shows. */
  label?: string;
  /** The icon before the text (default the menu icon). */
  icon?: ReactNode;
  /** A count on the pill's corner (unread replies, waiting work); `0` and absent show none. */
  count?: number;
  /** What the count counts, for assistive technology (default "N items waiting"). */
  countLabel?: string;
  className?: string;
  /** Extra classes of the count. */
  countClassName?: string;
}

const PILL_CLASS =
  'pointer-events-auto relative inline-flex h-12 items-center gap-2 rounded-full bg-foreground ps-3.5 pe-[1.125rem] text-background shadow-surface-raised outline-none transition-transform duration-150 active:scale-95 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 max-[359px]:w-12 max-[359px]:justify-center max-[359px]:px-0';
const COUNT_CLASS =
  'absolute -top-1.5 -end-1 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-counter px-1 text-[11px] leading-none font-bold text-counter-foreground tabular-nums ring-2 ring-background';

/**
 * The phone's way into the menu: a 48 px pill with the menu icon and "Menu" (the icon alone below 360 px; the accessible
 * name stays), a count on its corner, `aria-haspopup="dialog"`. `AppShell bottomBar` draws it in its bottom bar.
 */
export const ShellMenuPill = ({ open, onToggle, triggerProps, label, icon, count, countLabel, className, countClassName }: ShellMenuPillProps) => {
  const { t } = useTranslate();
  const text = label ?? t('Menu', { context: 'menu-button' });
  const counted = count !== undefined && count > 0;
  const accessibleName = counted
    ? `${text}, ${countLabel ?? t('{count, plural, one {# item waiting} other {# items waiting}}', { count })}`
    : text;
  const { ref, ...attributes } = triggerProps ?? { ref: undefined };
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      {...attributes}
      ref={ref as Ref<HTMLButtonElement> | undefined}
      aria-label={accessibleName}
      data-shell-menu-pill=""
      data-agent-skip=""
      onClick={onToggle}
      className={cn(PILL_CLASS, className)}
    >
      {icon ?? <Menu aria-hidden className="size-[1.125rem] shrink-0" />}
      <span aria-hidden className="text-[15px] leading-5 font-bold whitespace-nowrap max-[359px]:hidden">
        {text}
      </span>
      {counted && (
        <span aria-hidden data-shell-menu-pill-count="" className={cn(COUNT_CLASS, countClassName)}>
          {count}
        </span>
      )}
    </button>
  );
};

export interface ShellBottomBarProps {
  /** The menu pill (or the host's own control); `AppShell` passes `ShellMenuPill`. */
  children?: ReactNode;
  /** The pill's slot element (its width is published as `--ddd-bottom-bar-menu-width`). */
  pillRef?: Ref<HTMLDivElement>;
  className?: string;
  /** `data-*` attributes of the bar. */
  [dataAttribute: `data-${string}`]: string | undefined;
}

/**
 * The phone's bottom bar (below 768 px): fixed at the window's bottom, click-through except its pill, a fade of the page
 * colour (`--page-ground`, else the background) behind the controls, one layer under a composer band
 * (`--layer-chrome`; the band sits at `calc(var(--layer-chrome) + 1)`). The pill sits `12px` from the right and from the
 * bottom plus the safe area and `--ddd-bottom-bar-lift`. It follows `body[data-ddd-bottom-bar]`: `composer` hides the
 * pill and moves the bar onto the keyboard (`--ddd-keyboard-inset`), `other` and `body.agent-modal-open` hide it.
 */
export const ShellBottomBar = ({ children, pillRef, className, ...rest }: ShellBottomBarProps) => {
  const dataAttributes = Object.fromEntries(Object.entries(rest).filter(([name]) => name.startsWith('data-')));
  return (
    <div {...dataAttributes} data-shell-bottom-bar="" className={className}>
      <div ref={pillRef} data-shell-bottom-bar-pill="">
        {children}
      </div>
    </div>
  );
};
