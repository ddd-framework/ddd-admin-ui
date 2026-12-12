'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import {
  type ActiveNavigation,
  isNavigationGroup,
  isNavigationGroupActive,
  type NavigationGroup,
  type NavigationIcon,
  type NavigationItem,
} from '../logic/pure/navigation.ts';
import { cn } from '../primitives/cn.ts';
import { NAV_ICON_CLASS, NAV_ROW_ACTIVE_CLASS, NAV_ROW_CLASS } from './navClasses.ts';
import { NavItemMarks } from './NavItemMarks.tsx';
import { ShellNavLink } from './ShellNavLink.tsx';
import { ShellNavList } from './ShellNavList.tsx';

/** What a host level's content receives: close the menu (after a choice), or go back to the menu's first level. */
export interface ShellMenuSheetLevelControls {
  close: () => void;
  back: () => void;
}

/**
 * A level of the host's own in the menu sheet (a list of projects, workspaces, accounts): a row on the first level that
 * opens it, and its content under a head with a back button.
 */
export interface ShellMenuSheetHostLevel {
  /** Stable id (the row's `data-menu-level`). */
  key: string;
  /** The row's text (translated when rendered, like the navigation's labels). */
  label: string;
  /** The level's head (default `label`); translated when rendered. */
  title?: string;
  icon?: NavigationIcon;
  /** Under the row's text: the current choice (the project shown). */
  description?: ReactNode;
  /** The level's content. */
  render: (controls: ShellMenuSheetLevelControls) => ReactNode;
}

/** The sheet's level: the menu, one group's entries, or a host level. A state of the sheet, never a route. */
export type ShellMenuSheetLevel = { kind: 'menu' } | { kind: 'group'; key: string } | { kind: 'host'; key: string };

/** Opened on a page inside a top-level group the sheet starts on that group's level; else on the menu. */
export const shellMenuSheetStartLevel = (
  items: readonly NavigationItem<string>[],
  active: ActiveNavigation<string> | null
): ShellMenuSheetLevel => {
  const group = items.find(item => isNavigationGroup(item) && isNavigationGroupActive(item, active) && item.children.length > 0);
  return group ? { kind: 'group', key: group.key } : { kind: 'menu' };
};

const SHEET_ROW_CLASS = 'h-11 pointer-coarse:h-12';
const CHEVRON_CLASS = 'ms-auto size-4 shrink-0 text-muted-foreground rtl:-scale-x-100';

const LevelHead = ({ title, onBack }: { title: string; onBack: () => void }) => {
  const { t } = useTranslate();
  return (
    <div data-menu-sheet-head="" className="flex min-h-11 items-center gap-1 px-1 pb-2">
      <button
        type="button"
        onClick={onBack}
        aria-label={t('Back', { context: 'menu-sheet' })}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-tint hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft aria-hidden className="size-5 rtl:-scale-x-100" />
      </button>
      <h2 className="min-w-0 truncate text-base font-semibold">{title}</h2>
    </div>
  );
};

/** The waiting work below a group (the sum of its entries' badges), shown on the row that opens its level. */
const badgeSumOf = (items: readonly NavigationItem<string>[]): number =>
  items.reduce((sum, item) => sum + (isNavigationGroup(item) ? badgeSumOf(item.children) : (item.badge ?? 0)), 0);

const MenuLevel = ({
  items,
  active,
  hostLevels,
  onOpen,
  onNavigate,
}: {
  items: readonly NavigationItem<string>[];
  active: ActiveNavigation<string> | null;
  hostLevels: readonly ShellMenuSheetHostLevel[];
  onOpen: (level: ShellMenuSheetLevel) => void;
  onNavigate: () => void;
}) => {
  const { t } = useTranslate();
  return (
    <ul className="space-y-1" data-menu-sheet-level="menu">
      {hostLevels.map(level => {
        const Icon = level.icon;
        return (
          <li key={`host:${level.key}`}>
            <button type="button" data-menu-level={level.key} onClick={() => onOpen({ kind: 'host', key: level.key })} className={cn(NAV_ROW_CLASS, SHEET_ROW_CLASS)}>
              {Icon ? <Icon aria-hidden className={NAV_ICON_CLASS} /> : null}
              <span className="flex min-w-0 flex-col items-start">
                <span className="min-w-0 truncate">{t(level.label)}</span>
                {level.description !== undefined && <span className="min-w-0 truncate text-xs text-muted-foreground">{level.description}</span>}
              </span>
              <ChevronRight aria-hidden className={CHEVRON_CLASS} />
            </button>
          </li>
        );
      })}
      {items.map(item => {
        const Icon = item.icon;
        if (isNavigationGroup(item) && item.children.length > 0) {
          const selected = isNavigationGroupActive(item, active);
          const badge = badgeSumOf(item.children);
          return (
            <li key={item.key}>
              <button
                type="button"
                data-nav-key={item.key}
                data-selected={selected || undefined}
                onClick={() => onOpen({ kind: 'group', key: item.key })}
                className={cn(NAV_ROW_CLASS, SHEET_ROW_CLASS, selected && NAV_ROW_ACTIVE_CLASS)}
              >
                {Icon ? <Icon aria-hidden className={NAV_ICON_CLASS} /> : <span aria-hidden className="size-[1.125rem] shrink-0" />}
                <span className="min-w-0 truncate">{t(item.label)}</span>
                {badge > 0 && <NavItemMarks item={{ badge }} />}
                <ChevronRight aria-hidden className={CHEVRON_CLASS} />
              </button>
            </li>
          );
        }
        const href = item.href;
        if (href === undefined) return null;
        const current = active?.item.key === item.key;
        return (
          <li key={item.key}>
            <ShellNavLink
              item={isNavigationGroup(item) ? { key: item.key, href, linkProps: item.linkProps } : item}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              data-selected={current || undefined}
              className={cn(NAV_ROW_CLASS, SHEET_ROW_CLASS, current && NAV_ROW_ACTIVE_CLASS)}
            >
              {Icon ? <Icon aria-hidden className={NAV_ICON_CLASS} /> : <span aria-hidden className="size-[1.125rem] shrink-0" />}
              <span className="min-w-0 truncate">{t(item.label)}</span>
              {!isNavigationGroup(item) && <NavItemMarks item={item} />}
            </ShellNavLink>
          </li>
        );
      })}
    </ul>
  );
};

const GroupLevel = ({
  group,
  active,
  pathname,
  onBack,
  onNavigate,
}: {
  group: NavigationGroup<string>;
  active: ActiveNavigation<string> | null;
  pathname: string | null;
  onBack: () => void;
  onNavigate: () => void;
}) => {
  const { t } = useTranslate();
  const current = active?.item.key === group.key;
  return (
    <div data-menu-sheet-level="group" data-nav-group={group.key}>
      <LevelHead title={t(group.label)} onBack={onBack} />
      {group.href !== undefined && (
        <ShellNavLink
          item={{ key: group.key, href: group.href, linkProps: group.linkProps }}
          onClick={onNavigate}
          aria-current={current ? 'page' : undefined}
          data-selected={current || undefined}
          className={cn(NAV_ROW_CLASS, SHEET_ROW_CLASS, 'mb-1', current && NAV_ROW_ACTIVE_CLASS)}
        >
          <span className="min-w-0 truncate">{t('Overview', { context: 'menu-sheet' })}</span>
        </ShellNavLink>
      )}
      <ShellNavList items={group.children} active={active} pathname={pathname} onNavigate={onNavigate} />
    </div>
  );
};

export interface ShellMenuSheetLevelsProps {
  items: readonly NavigationItem<string>[];
  active: ActiveNavigation<string> | null;
  pathname: string | null;
  hostLevels?: readonly ShellMenuSheetHostLevel[];
  /** Closes the menu (a followed link, a host level's choice). */
  onClose: () => void;
}

/**
 * The menu one level at a time (`AppShell mobileMenuLevels`): the first level lists the host's levels (a project list)
 * and the navigation's top entries, a group as a row that opens its entries under a head with a back button. Opened on
 * a page inside a group, it starts on that group. Every level change scrolls to its top and moves the focus to its
 * current entry (else its first control).
 */
export const ShellMenuSheetLevels = ({ items, active, pathname, hostLevels = [], onClose }: ShellMenuSheetLevelsProps) => {
  const { t } = useTranslate();
  const [level, setLevel] = useState<ShellMenuSheetLevel>(() => shellMenuSheetStartLevel(items, active));
  const containerRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const back = () => setLevel({ kind: 'menu' });

  // a level change (not the first level: the dialog focuses on open) moves the focus into the new level
  // biome-ignore lint/correctness/useExhaustiveDependencies: the level is the trigger, its content is read from the DOM
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.closest<HTMLElement>('nav')?.scrollTo?.({ top: 0 });
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const target =
      container.querySelector<HTMLElement>('[data-selected], [aria-current]') ??
      container.querySelector<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
    target?.focus({ preventScroll: true });
  }, [level]);

  const group = level.kind === 'group' ? items.find(item => item.key === level.key) : undefined;
  const hostLevel = level.kind === 'host' ? hostLevels.find(candidate => candidate.key === level.key) : undefined;
  let content: ReactNode;
  if (group && isNavigationGroup(group)) {
    content = <GroupLevel group={group} active={active} pathname={pathname} onBack={back} onNavigate={onClose} />;
  } else if (hostLevel) {
    content = (
      <div data-menu-sheet-level="host" data-menu-level={hostLevel.key}>
        <LevelHead title={t(hostLevel.title ?? hostLevel.label)} onBack={back} />
        {hostLevel.render({ close: onClose, back })}
      </div>
    );
  } else {
    content = <MenuLevel items={items} active={active} hostLevels={hostLevels} onOpen={setLevel} onNavigate={onClose} />;
  }
  return (
    <div ref={containerRef} data-menu-sheet-levels="" data-level={level.kind}>
      {content}
    </div>
  );
};
