'use client';

import { Slot } from 'radix-ui';
import { type CSSProperties, type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import {
  filterNavigation,
  findActiveNavigation,
  type LeadingCrumb,
  menuNavigationOf,
  type NavigationAccess,
  type NavigationItem,
  type ResolvedCrumb,
} from '../logic/pure/navigation.ts';
import { cn } from '../primitives/cn.ts';
import { useCurrentPathname } from '../primitives/pathname.tsx';
import { type BreadcrumbFoldWidths, ShellBreadcrumbs } from './ShellBreadcrumbs.tsx';
import {
  type ShellNavDisplay,
  ShellNavDisplayContext,
  type ShellNavLinkPropsOption,
  type ShellNavigationValue,
  ShellNavigationContext,
  type UseEntityLabel,
} from './shellContext.ts';
import { ShellDocumentTitle, type ShellDocumentTitleProps } from './ShellDocumentTitle.tsx';
import {
  ShellMenuButton,
  type ShellMenuTriggerProps,
  ShellMobileMenu,
  type ShellMobileMenuButton,
  type ShellMobileMenuSide,
} from './ShellMobileMenu.tsx';
import { ShellSidebar, type SidebarToggleLabels } from './ShellSidebar.tsx';
import { ShellTopBar } from './ShellTopBar.tsx';
import { SIDEBAR_COLLAPSED_STORAGE_KEY, type SidebarCollapsedStorageValues, useSidebarCollapsed } from './useSidebarCollapsed.ts';
import type { ShellShortcut } from './shellShortcut.ts';
import { type ShellShortcutOptions, SIDEBAR_SHORTCUT_KEY, useShellShortcut } from './useShellShortcut.ts';

export interface ShellNavigationProviderProps<TEntity extends string = string> {
  /** The whole navigation tree. */
  navigation: readonly NavigationItem<TEntity>[];
  canAccess?: NavigationAccess;
  useEntityLabel?: UseEntityLabel<TEntity>;
  /** Overrides the provider's pathname hook. */
  pathname?: string | null;
  /** Crumbs before the navigation's own (scope crumbs) for the breadcrumbs (never in the document title). */
  leadingCrumbs?: readonly LeadingCrumb[];
  /** The query string the query crumbs read (the host's search parameters; default the pathname's own). */
  search?: string | URLSearchParams | null;
  /** Rights on any crumb (segments and query crumbs included): `false` turns it into text. A stable function. */
  canAccessCrumb?: (crumb: ResolvedCrumb<string>) => boolean;
  children: ReactNode;
}

/** The navigation context of `AppShell` without the shell: breadcrumbs and the document title in a host's own frame. */
export const ShellNavigationProvider = <TEntity extends string = string>({
  navigation,
  canAccess,
  useEntityLabel,
  pathname,
  leadingCrumbs,
  search,
  canAccessCrumb,
  children,
}: ShellNavigationProviderProps<TEntity>) => {
  const adapterPathname = useCurrentPathname();
  const path = pathname !== undefined ? pathname : adapterPathname;
  const value = useMemo<ShellNavigationValue>(
    () => ({
      items: navigation as readonly NavigationItem<string>[],
      canAccess,
      useEntityLabel: useEntityLabel as UseEntityLabel<string> | undefined,
      pathname: path,
      ...(leadingCrumbs !== undefined ? { leadingCrumbs } : {}),
      ...(search !== undefined ? { search } : {}),
      ...(canAccessCrumb !== undefined ? { canAccessCrumb } : {}),
    }),
    [navigation, canAccess, useEntityLabel, path, leadingCrumbs, search, canAccessCrumb]
  );
  return <ShellNavigationContext.Provider value={value}>{children}</ShellNavigationContext.Provider>;
};

export interface AppShellProps<TEntity extends string = string> {
  /** The ONE navigation tree: sidebar, mobile menu, breadcrumbs and document title read it. A stable value. */
  navigation: readonly NavigationItem<TEntity>[];
  /** The rights predicate: refused items leave the sidebar; their crumbs turn into text. A stable function. */
  canAccess?: NavigationAccess;
  /** Names entity crumbs (a hook passed by reference). */
  useEntityLabel?: UseEntityLabel<TEntity>;
  /** Overrides the provider's pathname hook (`AdminUiProvider.usePathname`). */
  pathname?: string | null;

  /** The logo (a home link), in the top bar and the mobile menu's header. */
  brand?: ReactNode;
  /** Top bar, after the brand. */
  topBarStart?: ReactNode;
  /** Top bar, the end cluster (language menu, account menu, shortcuts). */
  topBarEnd?: ReactNode;
  /** Above the top bar row; `--nav-h` covers both. */
  banner?: ReactNode;
  /** `true` (default): the breadcrumbs of the navigation; a node: the host's own; `false`: none. */
  breadcrumbs?: boolean | ReactNode;
  /** Over the sidebar list while expanded (a scope selector), and its compact form on the rail. */
  sidebarHeader?: ReactNode;
  sidebarRailHeader?: ReactNode;
  /** Between the sidebar list and its collapse toggle. */
  sidebarFooter?: ReactNode;
  /** The mobile menu's footer (account, sign out); its header shows `brand`. */
  mobileMenuFooter?: ReactNode;
  /** Behind everything (e.g. `ShaderBackground` from `./shell-background`, a separate entry). */
  background?: ReactNode;
  /** Keeps `document.title` on the navigation (`{ appName }`); absent or `false`: the title is left alone. */
  documentTitle?: false | Omit<ShellDocumentTitleProps<TEntity>, 'navigation' | 'useEntityLabel' | 'pathname'>;

  /** localStorage key of the collapsed sidebar (one per area). */
  collapsedStorageKey?: string;
  /**
   * The shortcut toggling the sidebar: a single key without Ctrl / ⌘ / Alt (default `'['`) or a combination with the
   * platform's command key (`{ key: 'b', mod: true }`: ⌘B on Apple systems, Ctrl+B elsewhere; `shift`, `alt` optional),
   * shown as key caps on the collapse row; `null`: no shortcut. Never fires while typing or in an open dialog or menu.
   */
  collapseShortcut?: ShellShortcut | null;
  /** Extra classes of the sidebar's collapse row (its button, after the package's row classes). */
  sidebarToggleClassName?: string;
  /** The collapse row's texts (`{ collapse, expand }`); absent: "Collapse sidebar" / "Expand sidebar". */
  sidebarToggleLabels?: SidebarToggleLabels;
  /** The navigation landmarks' name (default "Main"). */
  navigationLabel?: string;
  className?: string;
  /** Classes of `<main>` (the page inset is the page's: `PageFrame` brings one). */
  contentClassName?: string;
  /** Inline style of the frame root (e.g. `--nav-h` for a taller banner). */
  style?: CSSProperties;
  /** Inline style of `<main>`. */
  contentStyle?: CSSProperties;
  /** `data-*` attributes of `<main>` (the root takes `data-*` props directly). */
  contentAttributes?: Readonly<Record<`data-${string}`, string | undefined>>;
  /** `data-*` attributes of the frame root. */
  [dataAttribute: `data-${string}`]: string | undefined;
  /** Extra classes of every navigation row in the sidebar column and the mobile menu (height, text size, gap). */
  navRowClassName?: string;
  /** Extra classes of every icon of the collapsed rail. */
  navRailRowClassName?: string;
  /** A child entry's icon in the list (default `true`); `false` hides it there and keeps it in the rail's flyout. */
  childIconsInList?: boolean;
  /** Classes of the menu button below `lg` (a host surface behind it). */
  menuButtonClassName?: string;
  /** Classes of the mobile menu's sheet. */
  mobileMenuClassName?: string;
  /** Classes of the mobile menu's header row (`--nav-h` tall by default). */
  mobileMenuHeaderClassName?: string;
  /** Called with the collapsed state after hydration and on every change (fixed elements outside the frame). */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Mirrors the collapsed state as `data-shell-collapsed` on `<html>` (for fixed elements outside the frame). */
  markDocumentCollapsed?: boolean;
  /** The mobile menu's header instead of `brand` (`null`: no header row). */
  mobileMenuHeader?: ReactNode;
  /** Extra classes of the waiting count on a list row. */
  navBadgeClassName?: string;
  /** Extra classes of a group's sub-list in the list (after its indent `ms-5 pt-1`). */
  navChildListClassName?: string;
  /** Extra classes of the list's top level (sidebar column and mobile menu). */
  navListClassName?: string;
  /** Extra classes of the sidebar's `<nav>` (its padding, its scroll area). */
  sidebarNavClassName?: string;
  /** The navigation is still loading (the rights arrive later): skeleton rows in the list and the rail (`true`: 6). */
  navigationLoading?: boolean | number;
  /**
   * Controlled open groups of the list (keys, any level; one open per level). The list reports every change, a toggle
   * or the group of a new route, through `onNavOpenGroupKeysChange`. Absent: the list keeps its own state.
   */
  navOpenGroupKeys?: readonly string[];
  onNavOpenGroupKeysChange?: (keys: string[]) => void;
  /** Extra classes of a group's flyout on the rail (its width: default `w-60`). */
  railFlyoutClassName?: string;
  /** `false`: on the rail a group's flyout heading links to the group's own page instead of a row of its own under it. */
  railGroupPageRow?: boolean;
  /** Classes of the top bar (`<header>`). */
  topBarClassName?: string;
  /** Extra classes of the top bar's row. */
  topBarRowClassName?: string;
  /** Crumbs before the navigation's own (a scope), never in the document title. */
  leadingCrumbs?: readonly LeadingCrumb[];
  /** The query string the query crumbs read (the host's search parameters; default the pathname's own). */
  search?: string | URLSearchParams | null;
  /** Rights on any crumb (segments and query crumbs included): `false` turns it into text. A stable function. */
  canAccessCrumb?: (crumb: ResolvedCrumb<string>) => boolean;
  /** Where the built-in breadcrumbs fold (default full from 40rem, the current crumb alone under 14rem). */
  breadcrumbFoldWidths?: BreadcrumbFoldWidths;
  /** The strings stored for the collapsed state (default `'1'` / `'0'`). */
  collapsedStorageValues?: SidebarCollapsedStorageValues;
  /** Options of the collapse shortcut (`media`, `ignoreSelector`). */
  collapseShortcutOptions?: ShellShortcutOptions;
  /**
   * The element of the content frame: `main` (default) or `div` when the pages bring their own `<main>` (one main
   * landmark per page). It keeps the id the "Skip to content" link targets either way.
   */
  contentElement?: 'main' | 'div';
  /** `data-*` attributes of the top bar's `<header>`. */
  topBarAttributes?: Readonly<Record<`data-${string}`, string | undefined>>;
  /** Classes of the sidebar's `<aside>`. */
  sidebarClassName?: string;
  /** `data-*` attributes of the sidebar's `<aside>`. */
  sidebarAttributes?: Readonly<Record<`data-${string}`, string | undefined>>;
  /** What tints on hover in a group row with its own page: `label` (default) link and caret apart, `row` the whole row. */
  navGroupRowHover?: 'label' | 'row';
  /** Extra classes of a group's toggle (the caret of a group with a page, the row button of one without). */
  navGroupToggleClassName?: string;
  /** Extra classes of the current entry's row in the list. */
  navActiveRowClassName?: string;
  /** Extra classes of the row of a group holding the current entry, in the list. */
  navActiveGroupClassName?: string;
  /** Extra classes of one list row (entries and groups) by item. A stable function. */
  navRowClassNameFor?: (item: NavigationItem<string>) => string | undefined;
  /** Extra classes of every entry in a rail flyout. */
  railFlyoutItemClassName?: string;
  /** Extra classes of the current entry in a rail flyout. */
  railFlyoutActiveItemClassName?: string;
  /** Delay in ms before a rail icon's tooltip opens (default: the provider's `tooltipDelayMs`). */
  railTooltipDelayMs?: number;
  /** Extra classes of a rail icon's tooltip. */
  railTooltipClassName?: string;
  /** Extra classes of every group heading in a rail flyout (the group's own and nested ones, as text or link). */
  railFlyoutHeadingClassName?: string;
  /** The rule under a rail flyout's heading (`true`, default); `false`: none. */
  railFlyoutHeadingSeparator?: boolean;
  /** Extra classes of the rule under a rail flyout's heading. */
  railFlyoutHeadingSeparatorClassName?: string;
  /** Extra classes of a group's caret (the chevron) in the list. */
  navGroupCaretClassName?: string;
  /**
   * Extra props of every in-app link of the shell (rows, rail, flyouts, mobile menu, breadcrumbs, account entries),
   * passed to the host's link component: `{ prefetch: false }`, or a function of `{ key, href }` (stable). An item's own
   * `linkProps` win; `external` entries never get them.
   */
  navLinkProps?: ShellNavLinkPropsOption;
  /** Classes of the mobile menu's overlay. */
  mobileMenuOverlayClassName?: string;
  /** The mobile menu's close button instead of the default (a button: it closes the menu); `false`: none. */
  mobileMenuCloseButton?: ReactNode | false;
  /** Extra classes of the mobile menu's `<nav>`. */
  mobileMenuNavClassName?: string;
  /** Extra classes of the mobile menu's footer. */
  mobileMenuFooterClassName?: string;
  /** A description of the mobile menu for assistive technology (its `aria-describedby`). */
  mobileMenuDescription?: ReactNode;
  /**
   * How the menu opens below `lg`: `start` (default) a drawer from the inline-start edge; `bottom` a bottom sheet over a
   * scrim with a drag handle (a drag down, Escape, the scrim and the close button close it), clear of the safe-area
   * insets, the focus kept inside and returned to the trigger.
   */
  mobileMenuSide?: ShellMobileMenuSide;
  /** Extra classes of the bottom sheet's drag handle. */
  mobileMenuHandleClassName?: string;
  /**
   * The host's own trigger of the phone menu instead of the top bar's menu button, rendered at the frame's root (not
   * inside the top bar) so the host can place it, e.g. in a fixed bottom bar: a button element (it toggles the menu
   * and gets its attributes) or a function of `{ open, toggle, triggerProps }` (spread `triggerProps` on the button).
   * Absent: the top bar's menu button.
   */
  mobileMenuButton?: ShellMobileMenuButton;
  children: ReactNode;
}

/**
 * The application frame: a fixed top bar (`ShellTopBar`: menu button, brand, slots, breadcrumbs), a fixed sidebar from
 * `lg` (`ShellSidebar`: the list, or the icon rail while collapsed — remembered per `collapsedStorageKey`, toggled by its
 * foot row and the `[` key), the mobile menu below `lg` (`ShellMobileMenu`), the content frame (`<main>`, reserving the
 * sidebar's width through `data-shell-collapsed`), an optional background and document title. Mechanism only: the
 * navigation, the rights predicate, the slots' content, the link component and the pathname come from the host.
 *
 * Hydration-safe: the stored collapse state applies right after hydration (the server renders the full column); the
 * scrolled state and the shortcut are read in effects. A "Skip to content" link is the first tab stop.
 */
export const AppShell = <TEntity extends string = string>({
  navigation,
  canAccess,
  useEntityLabel,
  pathname,
  brand,
  topBarStart,
  topBarEnd,
  banner,
  breadcrumbs = true,
  sidebarHeader,
  sidebarRailHeader,
  sidebarFooter,
  mobileMenuFooter,
  background,
  documentTitle = false,
  collapsedStorageKey = SIDEBAR_COLLAPSED_STORAGE_KEY,
  collapseShortcut = SIDEBAR_SHORTCUT_KEY,
  navigationLabel,
  className,
  contentClassName,
  style,
  contentStyle,
  contentAttributes,
  navRowClassName,
  navRailRowClassName,
  childIconsInList = true,
  menuButtonClassName,
  mobileMenuClassName,
  mobileMenuHeaderClassName,
  onCollapsedChange,
  markDocumentCollapsed = false,
  mobileMenuHeader,
  navBadgeClassName,
  navChildListClassName,
  navListClassName,
  sidebarNavClassName,
  navigationLoading,
  navOpenGroupKeys,
  onNavOpenGroupKeysChange,
  railFlyoutClassName,
  railGroupPageRow,
  topBarClassName,
  topBarRowClassName,
  leadingCrumbs,
  search,
  canAccessCrumb,
  breadcrumbFoldWidths,
  collapsedStorageValues,
  collapseShortcutOptions,
  contentElement = 'main',
  topBarAttributes,
  sidebarClassName,
  sidebarAttributes,
  navGroupRowHover,
  navGroupToggleClassName,
  navActiveRowClassName,
  navActiveGroupClassName,
  navRowClassNameFor,
  railFlyoutItemClassName,
  railFlyoutActiveItemClassName,
  railTooltipDelayMs,
  railTooltipClassName,
  railFlyoutHeadingClassName,
  railFlyoutHeadingSeparator,
  railFlyoutHeadingSeparatorClassName,
  navGroupCaretClassName,
  sidebarToggleClassName,
  sidebarToggleLabels,
  navLinkProps,
  mobileMenuOverlayClassName,
  mobileMenuCloseButton,
  mobileMenuNavClassName,
  mobileMenuFooterClassName,
  mobileMenuDescription,
  mobileMenuSide = 'start',
  mobileMenuHandleClassName,
  mobileMenuButton,
  children,
  ...rootAttributes
}: AppShellProps<TEntity>) => {
  const { t } = useTranslate();
  const adapterPathname = useCurrentPathname();
  const path = pathname !== undefined ? pathname : adapterPathname;
  const [collapsed, setCollapsed] = useSidebarCollapsed(collapsedStorageKey, { values: collapsedStorageValues });
  const toggleCollapsed = useCallback(() => setCollapsed(), [setCollapsed]);
  useShellShortcut(collapseShortcut, toggleCollapsed, collapseShortcutOptions);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleMobileMenu = useCallback(() => setMobileOpen(open => !open), []);
  const mobileTriggerRef = useRef<HTMLElement | null>(null);
  const setMobileTrigger = useCallback((element: HTMLElement | null) => {
    mobileTriggerRef.current = element;
  }, []);
  // the collapsed state for elements outside the frame (after hydration, like the frame's own attribute)
  useEffect(() => {
    onCollapsedChange?.(collapsed);
  }, [collapsed, onCollapsedChange]);
  useEffect(() => {
    if (!markDocumentCollapsed) return;
    const root = document.documentElement;
    root.toggleAttribute('data-shell-collapsed', collapsed);
    return () => root.removeAttribute('data-shell-collapsed');
  }, [collapsed, markDocumentCollapsed]);
  const navDisplay = useMemo<ShellNavDisplay>(
    () => ({
      rowClassName: navRowClassName,
      railRowClassName: navRailRowClassName,
      childIconsInList,
      badgeClassName: navBadgeClassName,
      childListClassName: navChildListClassName,
      listClassName: navListClassName,
      loading: navigationLoading,
      openGroupKeys: navOpenGroupKeys,
      onOpenGroupKeysChange: onNavOpenGroupKeysChange,
      railFlyoutClassName,
      railGroupPageRow,
      groupRowHover: navGroupRowHover,
      groupToggleClassName: navGroupToggleClassName,
      activeRowClassName: navActiveRowClassName,
      activeGroupClassName: navActiveGroupClassName,
      rowClassNameFor: navRowClassNameFor,
      railFlyoutItemClassName,
      railFlyoutActiveItemClassName,
      railTooltipDelayMs,
      railTooltipClassName,
      railFlyoutHeadingClassName,
      railFlyoutHeadingSeparator,
      railFlyoutHeadingSeparatorClassName,
      groupCaretClassName: navGroupCaretClassName,
      linkProps: navLinkProps,
    }),
    [
      navRowClassName,
      navRailRowClassName,
      childIconsInList,
      navBadgeClassName,
      navChildListClassName,
      navListClassName,
      navigationLoading,
      navOpenGroupKeys,
      onNavOpenGroupKeysChange,
      railFlyoutClassName,
      railGroupPageRow,
      navGroupRowHover,
      navGroupToggleClassName,
      navActiveRowClassName,
      navActiveGroupClassName,
      navRowClassNameFor,
      railFlyoutItemClassName,
      railFlyoutActiveItemClassName,
      railTooltipDelayMs,
      railTooltipClassName,
      railFlyoutHeadingClassName,
      railFlyoutHeadingSeparator,
      railFlyoutHeadingSeparatorClassName,
      navGroupCaretClassName,
      navLinkProps,
    ]
  );
  const dataAttributes = Object.fromEntries(Object.entries(rootAttributes).filter(([name]) => name.startsWith('data-')));
  const ids = useId();
  const sidebarId = `${ids}-sidebar`;
  const mobileMenuId = `${ids}-menu`;
  const mainId = `${ids}-main`;

  const items = navigation as readonly NavigationItem<string>[];
  const visible = useMemo(() => filterNavigation(items, canAccess), [items, canAccess]);
  const active = useMemo(() => findActiveNavigation(visible, path), [visible, path]);
  // crumb-only entries resolve the active entry and the crumbs, but the menus do not draw them
  const menuItems = useMemo(() => menuNavigationOf(visible), [visible]);
  const value = useMemo<ShellNavigationValue>(
    () => ({
      items,
      canAccess,
      useEntityLabel: useEntityLabel as UseEntityLabel<string> | undefined,
      pathname: path,
      ...(leadingCrumbs !== undefined ? { leadingCrumbs } : {}),
      ...(search !== undefined ? { search } : {}),
      ...(canAccessCrumb !== undefined ? { canAccessCrumb } : {}),
    }),
    [items, canAccess, useEntityLabel, path, leadingCrumbs, search, canAccessCrumb]
  );

  return (
    <ShellNavigationContext.Provider value={value}>
      <ShellNavDisplayContext.Provider value={navDisplay}>
      <div {...dataAttributes} data-shell="" data-shell-collapsed={collapsed || undefined} className={cn('min-h-svh pt-(--nav-h)', className)} style={style}>
        <a
          href={`#${mainId}`}
          className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-(--layer-popover) focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow-surface-raised focus:ring-2 focus:ring-ring"
        >
          {t('Skip to content')}
        </a>
        {background}
        <ShellTopBar
          banner={banner}
          menuButton={
            mobileMenuButton === undefined ? (
              <ShellMenuButton
                ref={setMobileTrigger}
                open={mobileOpen}
                onOpenChange={setMobileOpen}
                controls={mobileMenuId}
                className={menuButtonClassName}
              />
            ) : null
          }
          brand={brand}
          start={topBarStart}
          breadcrumbs={breadcrumbs === true ? <ShellBreadcrumbs foldWidths={breadcrumbFoldWidths} /> : breadcrumbs === false ? null : breadcrumbs}
          end={topBarEnd}
          className={topBarClassName}
          rowClassName={topBarRowClassName}
          {...topBarAttributes}
        />
        <ShellSidebar
          id={sidebarId}
          items={menuItems}
          active={active}
          pathname={path}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          shortcut={collapseShortcut}
          label={navigationLabel}
          header={sidebarHeader}
          railHeader={sidebarRailHeader}
          footer={sidebarFooter}
          navClassName={sidebarNavClassName}
          className={sidebarClassName}
          toggleClassName={sidebarToggleClassName}
          toggleLabels={sidebarToggleLabels}
          {...sidebarAttributes}
        />
        <ShellMobileMenu
          id={mobileMenuId}
          open={mobileOpen}
          onOpenChange={setMobileOpen}
          items={menuItems}
          active={active}
          pathname={path}
          label={navigationLabel}
          header={mobileMenuHeader !== undefined ? mobileMenuHeader : brand}
          footer={mobileMenuFooter}
          className={mobileMenuClassName}
          headerClassName={mobileMenuHeaderClassName}
          overlayClassName={mobileMenuOverlayClassName}
          closeButton={mobileMenuCloseButton}
          navClassName={mobileMenuNavClassName}
          footerClassName={mobileMenuFooterClassName}
          description={mobileMenuDescription}
          side={mobileMenuSide}
          handleClassName={mobileMenuHandleClassName}
          returnFocusRef={mobileTriggerRef}
        />
        {mobileMenuButton !== undefined &&
          (() => {
            const triggerProps: ShellMenuTriggerProps = {
              ref: setMobileTrigger,
              'aria-haspopup': 'dialog',
              'aria-expanded': mobileOpen,
              'aria-controls': mobileOpen ? mobileMenuId : undefined,
              'data-shell-menu-button': '',
            };
            if (typeof mobileMenuButton === 'function') return mobileMenuButton({ open: mobileOpen, toggle: toggleMobileMenu, triggerProps });
            return (
              <Slot.Root {...triggerProps} onClick={toggleMobileMenu}>
                {mobileMenuButton}
              </Slot.Root>
            );
          })()}
        <div data-shell-content="">
          {contentElement === 'div' ? (
            <div {...contentAttributes} id={mainId} tabIndex={-1} className={cn('w-full outline-none', contentClassName)} style={contentStyle}>
              {children}
            </div>
          ) : (
            <main {...contentAttributes} id={mainId} tabIndex={-1} className={cn('w-full outline-none', contentClassName)} style={contentStyle}>
              {children}
            </main>
          )}
        </div>
        {documentTitle && <ShellDocumentTitle {...documentTitle} />}
      </div>
      </ShellNavDisplayContext.Provider>
    </ShellNavigationContext.Provider>
  );
};
