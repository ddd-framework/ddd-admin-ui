'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Direction } from 'radix-ui';
import type { ReactNode, Ref } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import type { ActiveNavigation, NavigationItem } from '../logic/pure/navigation.ts';
import { cn } from '../primitives/cn.ts';
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.tsx';
import { NAV_ICON_CLASS, NAV_ROW_CLASS } from './navClasses.ts';
import { ShellNavList } from './ShellNavList.tsx';
import { ShellNavRail } from './ShellNavRail.tsx';
import { type ShellShortcutCombination, type ShellShortcuts, shellShortcutAriaKeys, shellShortcutKeyCaps, shellShortcutList } from './shellShortcut.ts';
import { useApplePlatform } from './useShellShortcut.ts';

/** The texts of the sidebar's collapse row (its label, `aria-label` and tooltip); absent: "Collapse sidebar" / "Expand sidebar". */
export interface SidebarToggleLabels {
  /** While the column is expanded (the row collapses it). */
  collapse?: string;
  /** While the rail shows (the row expands it). */
  expand?: string;
}

export interface ShellSidebarProps {
  /** The tree the viewer may see (filtered by the rights predicate). */
  items: readonly NavigationItem<string>[];
  active: ActiveNavigation<string> | null;
  pathname: string | null;
  /** The icon rail instead of the full column. */
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /**
   * The shortcut shown on the toggle as key caps (`'['`, or `{ key: 'b', mod: true }`: ⌘ B / Ctrl B); a list shows its
   * first and names all in `aria-keyshortcuts`; `null`: none.
   */
  shortcut?: ShellShortcuts | null;
  /** The element the collapse row opens or collapses (`aria-controls`; default the `<aside>`'s `id`). */
  toggleControls?: string;
  /**
   * Draw the icon rail although `collapsed` is `false` (the adaptive shell's tablet width: the rail always, its control
   * opens the whole menu over the page). The collapse row then reads "Expand sidebar".
   */
  rail?: boolean;
  /**
   * `standard` (default): shown from `lg`. `adaptive`: shown from 768 px (the rail on tablets, `rail`), hidden on phones;
   * the breakpoints of `AppShell navLayout="adaptive"`.
   */
  layout?: 'standard' | 'adaptive';
  /** Extra classes of the collapse row's button (after the package's row classes). */
  toggleClassName?: string;
  /** The collapse row's texts instead of "Collapse sidebar" / "Expand sidebar". */
  toggleLabels?: SidebarToggleLabels;
  /** The `<aside>` element (`AppShell` measures its width for `--ddd-content-inset-left`). */
  ref?: Ref<HTMLElement>;
  /** The id of the `<aside>` (the toggle's `aria-controls`). */
  id?: string;
  /** The navigation landmark's name (default "Main"). */
  label?: string;
  /** Above the list while expanded (a scope or workspace selector). */
  header?: ReactNode;
  /** Its compact form on the rail. */
  railHeader?: ReactNode;
  /** Between the list and the collapse toggle. */
  footer?: ReactNode;
  className?: string;
  /** Extra classes of the `<nav>` holding the list or the rail (its padding, its scroll area). */
  navClassName?: string;
  /** `data-*` attributes of the `<aside>`. */
  [dataAttribute: `data-${string}`]: string | undefined;
}

const SIDEBAR_NAV_CLASS = 'min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pt-2 pb-4';

const KEY_CAP_CLASS = 'rounded bg-tint-strong px-1.5 font-sans text-[11px] leading-5 text-muted-foreground';
const TOOLTIP_KEY_CAP_CLASS = 'rounded bg-background/20 px-1 font-sans text-[11px]';

/** A combination's key caps, one `<kbd>` per key in a row (a single key keeps its one `<kbd>`). */
const ShortcutKeyCaps = ({
  shortcut,
  apple,
  className,
  keyClassName,
}: {
  shortcut: ShellShortcutCombination;
  apple: boolean;
  className: string;
  keyClassName: string;
}) => {
  const { t } = useTranslate();
  const caps = shellShortcutKeyCaps(shortcut, apple, {
    ctrl: t('Ctrl', { context: 'keyboard' }),
    shift: t('Shift', { context: 'keyboard' }),
    alt: t('Alt', { context: 'keyboard' }),
  });
  return (
    <span aria-hidden data-shell-shortcut="" className={cn(className, 'inline-flex items-center gap-0.5')}>
      {caps.map((cap, index) => (
        <kbd key={index} className={keyClassName}>
          {cap}
        </kbd>
      ))}
    </span>
  );
};

const CollapseToggle = ({
  collapsed,
  onToggle,
  controls,
  shortcut,
  className,
  labels,
}: {
  collapsed: boolean;
  onToggle: () => void;
  controls?: string;
  shortcut: ShellShortcuts | null;
  className?: string;
  labels?: SidebarToggleLabels;
}) => {
  const { t } = useTranslate();
  const apple = useApplePlatform();
  const shortcuts = shellShortcutList(shortcut);
  const shown = shortcuts[0] ?? null;
  const label = collapsed ? (labels?.expand ?? t('Expand sidebar')) : (labels?.collapse ?? t('Collapse sidebar'));
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const side = Direction.useDirection() === 'rtl' ? 'left' : 'right';
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onToggle}
          aria-label={label}
          aria-expanded={!collapsed}
          aria-controls={controls}
          aria-keyshortcuts={shortcuts.length > 0 ? shortcuts.map(one => shellShortcutAriaKeys(one, apple)).join(' ') : undefined}
          data-shell-collapse-toggle=""
          data-agent-skip=""
          className={cn(NAV_ROW_CLASS, 'text-muted-foreground hover:text-foreground', collapsed && 'mx-auto w-11 justify-center px-0', className)}
        >
          <Icon aria-hidden className={cn(NAV_ICON_CLASS, 'rtl:-scale-x-100')} />
          {!collapsed && (
            <>
              <span aria-hidden className="min-w-0 truncate">
                {label}
              </span>
              {shown !== null && (typeof shown === 'string' ? (
                <kbd aria-hidden className={cn('ms-auto', KEY_CAP_CLASS)}>
                  {shown}
                </kbd>
              ) : (
                <ShortcutKeyCaps shortcut={shown} apple={apple} className="ms-auto" keyClassName={KEY_CAP_CLASS} />
              ))}
            </>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={8}>
        {label}
        {shown !== null && (typeof shown === 'string' ? (
          <kbd className={cn('ms-1.5', TOOLTIP_KEY_CAP_CLASS)}>{shown}</kbd>
        ) : (
          <ShortcutKeyCaps shortcut={shown} apple={apple} className="ms-1.5" keyClassName={TOOLTIP_KEY_CAP_CLASS} />
        ))}
      </TooltipContent>
    </Tooltip>
  );
};

/**
 * The desktop sidebar (from `lg`): a fixed column under the top bar, `--sidebar-w` wide, or the icon rail
 * (`--sidebar-rail-w`) while collapsed; the width animates (not with reduced motion). A `<nav>` landmark holds the list
 * (or the rail); the foot row toggles the rail and shows the shortcut. Below `lg` it is hidden: the mobile menu is the
 * navigation there. Its inline-start edge follows the writing direction.
 */
export const ShellSidebar = ({
  items,
  active,
  pathname,
  collapsed,
  onToggleCollapsed,
  shortcut = null,
  id,
  label,
  header,
  railHeader,
  footer,
  className,
  navClassName,
  toggleClassName,
  toggleLabels,
  toggleControls,
  rail = false,
  layout = 'standard',
  ref,
  ...rest
}: ShellSidebarProps) => {
  const { t } = useTranslate();
  const railShown = collapsed || rail;
  const top = railShown ? railHeader : header;
  const dataAttributes = Object.fromEntries(Object.entries(rest).filter(([name]) => name.startsWith('data-')));
  return (
    <aside
      {...dataAttributes}
      ref={ref}
      id={id}
      data-shell-sidebar=""
      data-collapsed={railShown || undefined}
      className={cn(
        layout === 'adaptive'
          ? 'hidden overflow-x-hidden md:fixed md:start-0 md:top-(--nav-h) md:bottom-0 md:z-(--layer-chrome) md:flex md:flex-col'
          : 'hidden overflow-x-hidden lg:fixed lg:start-0 lg:top-(--nav-h) lg:bottom-0 lg:z-(--layer-chrome) lg:flex lg:flex-col',
        'transition-[width] duration-300 ease-out motion-reduce:transition-none',
        layout === 'adaptive' ? (railShown ? 'md:w-(--sidebar-rail-w)' : 'md:w-(--sidebar-w)') : collapsed ? 'lg:w-(--sidebar-rail-w)' : 'lg:w-(--sidebar-w)',
        className
      )}
    >
      {top && <div className={cn('shrink-0 px-3 pt-2 pb-1', railShown && 'flex justify-center')}>{top}</div>}
      <nav
        aria-label={label ?? t('Main', { context: 'navigation' })}
        className={navClassName ? cn(SIDEBAR_NAV_CLASS, navClassName) : SIDEBAR_NAV_CLASS}
      >
        {railShown ? <ShellNavRail items={items} active={active} /> : <ShellNavList items={items} active={active} pathname={pathname} />}
      </nav>
      {footer && <div className="shrink-0 px-3 pb-1">{footer}</div>}
      <div className="shrink-0 px-3 py-2">
        <CollapseToggle
          collapsed={railShown}
          onToggle={onToggleCollapsed}
          controls={toggleControls ?? id}
          shortcut={shortcut}
          className={toggleClassName}
          labels={toggleLabels}
        />
      </div>
    </aside>
  );
};
