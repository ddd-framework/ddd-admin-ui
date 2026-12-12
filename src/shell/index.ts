// The shell entry: the application frame (top bar, sidebar with groups, the icon rail and its shortcut, the mobile
// menu, the phone's bottom bar with its menu pill and its body contract, the content frame), the breadcrumbs and the
// document title from the one navigation tree, and the data-fed account and language menus. The navigation model and
// its resolver are pure and live in ./logic.
export { AccountAvatar, AccountMenu, AccountSummary } from './AccountMenu.tsx';
export type { AccountMenuEntry, AccountMenuProps } from './AccountMenu.tsx';
export { ADAPTIVE_SHELL_SHORTCUTS, AppShell, ShellNavigationProvider } from './AppShell.tsx';
export type { AppShellProps, ShellLook, ShellNavigationProviderProps, ShellNavLayout } from './AppShell.tsx';
export {
  BOTTOM_BAR_ATTRIBUTE,
  BOTTOM_BAR_COMPOSER_FOCUS_EVENT,
  BOTTOM_BAR_CSS_VARIABLES,
  BOTTOM_BAR_HIDING_BODY_CLASS,
  BOTTOM_BAR_STATES,
  isBottomBarComposerFocused,
  setBottomBarComposerFocused,
} from './bottomBarContract.ts';
export type { BottomBarState } from './bottomBarContract.ts';
export { moveShellNavFocus, shellNavKeyAction } from './navArrowKeys.ts';
export type { ShellNavKeyAction, ShellNavKeyRow } from './navArrowKeys.ts';
export { limitNavigationDepth, menuActiveOf } from './navDepth.ts';
export type { ShellMenuActive } from './navDepth.ts';
export { ShellBottomBar, ShellMenuPill } from './ShellBottomBar.tsx';
export type { ShellBottomBarProps, ShellMenuPillProps } from './ShellBottomBar.tsx';
export {
  SHELL_ADAPTIVE_DESKTOP_QUERY,
  SHELL_PHONE_QUERY,
  SHELL_TABLET_QUERY,
  SHELL_TABLET_UP_QUERY,
  useShellMediaQuery,
} from './shellBreakpoints.ts';
export { ShellMenuSheetLevels, shellMenuSheetStartLevel } from './ShellMenuSheetLevels.tsx';
export type {
  ShellMenuSheetHostLevel,
  ShellMenuSheetLevel,
  ShellMenuSheetLevelControls,
  ShellMenuSheetLevelsProps,
} from './ShellMenuSheetLevels.tsx';
export { LanguageMenu, LanguageMenuItems, LanguageMenuSub } from './LanguageMenu.tsx';
export type { LanguageMenuProps, LanguageOption } from './LanguageMenu.tsx';
export { MarkedNavIcon, NavItemMarks } from './NavItemMarks.tsx';
export { ShellBreadcrumbs } from './ShellBreadcrumbs.tsx';
export type { BreadcrumbFoldBasis, BreadcrumbFoldWidths, ShellBreadcrumbsProps } from './ShellBreadcrumbs.tsx';
export { ShellNavDisplayContext, ShellNavigationContext, useShellNavigation } from './shellContext.ts';
export type { EntityLabelRequest, EntityLabelResult, ShellNavDisplay, ShellNavigationValue, ShellNavLinkPropsOption, UseEntityLabel } from './shellContext.ts';
export { ShellNavDisplayProvider } from './ShellNavDisplayProvider.tsx';
export type { ShellNavDisplayProviderProps } from './ShellNavDisplayProvider.tsx';
export { ShellDocumentTitle } from './ShellDocumentTitle.tsx';
export type { ShellDocumentTitleProps } from './ShellDocumentTitle.tsx';
export { ShellMenuButton, ShellMobileMenu } from './ShellMobileMenu.tsx';
export type {
  ShellMenuButtonProps,
  ShellMenuButtonRenderProps,
  ShellMenuTriggerProps,
  ShellMobileMenuButton,
  ShellMobileMenuProps,
  ShellMobileMenuSide,
} from './ShellMobileMenu.tsx';
export { ShellNavLink } from './ShellNavLink.tsx';
export type { ShellNavLinkProps } from './ShellNavLink.tsx';
export { ShellNavList } from './ShellNavList.tsx';
export type { ShellNavListProps } from './ShellNavList.tsx';
export { ShellNavRail } from './ShellNavRail.tsx';
export type { ShellNavRailProps } from './ShellNavRail.tsx';
export { ShellSidebar } from './ShellSidebar.tsx';
export type { ShellSidebarProps, SidebarToggleLabels } from './ShellSidebar.tsx';
export { ShellTopBar } from './ShellTopBar.tsx';
export type { ShellTopBarProps } from './ShellTopBar.tsx';
export { SIDEBAR_COLLAPSED_STORAGE_KEY, SIDEBAR_COLLAPSED_STORAGE_VALUES, useSidebarCollapsed } from './useSidebarCollapsed.ts';
export type { SidebarCollapsedStorageValues, UseSidebarCollapsedOptions } from './useSidebarCollapsed.ts';
export {
  createShellShortcutHandler,
  SHELL_DESKTOP_QUERY,
  SHELL_SHORTCUT_IGNORED_SELECTOR,
  SIDEBAR_SHORTCUT_KEY,
  useApplePlatform,
  useShellShortcut,
} from './useShellShortcut.ts';
export type { ShellShortcutHandlerOptions, ShellShortcutOptions } from './useShellShortcut.ts';
export {
  detectApplePlatform,
  isApplePlatformName,
  matchesShellShortcut,
  shellShortcutAriaKeys,
  shellShortcutKeyCaps,
  shellShortcutList,
} from './shellShortcut.ts';
export type {
  ShellShortcut,
  ShellShortcutCombination,
  ShellShortcutKeyEvent,
  ShellShortcutModifierLabels,
  ShellShortcuts,
} from './shellShortcut.ts';
