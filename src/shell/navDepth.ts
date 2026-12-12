// The side menu's drawn levels (`AppShell navDepth`): the menu draws `depth` levels of the navigation tree; a group on
// the last drawn level becomes an entry (its own page, else its first entry's page) whose row stays current while the
// route is any page below it. The tree itself (breadcrumbs, document title) keeps every level. Pure.
import {
  type ActiveNavigation,
  isNavigationGroup,
  type NavigationGroup,
  type NavigationItem,
  type NavigationLeaf,
} from '../logic/pure/navigation.ts';

/** The menu's active entry: `beneath` when the route is a page the menu does not draw (below the entry's row). */
export interface ShellMenuActive<TEntity extends string = string> extends ActiveNavigation<TEntity> {
  beneath?: boolean;
}

/** The first in-app page of a group, depth first (`null` without one). */
const firstPageOf = (group: NavigationGroup<string>): string | null => {
  if (group.href !== undefined) return group.href;
  for (const child of group.children) {
    if (isNavigationGroup(child)) {
      const href = firstPageOf(child);
      if (href !== null) return href;
    } else if (!child.external) return child.href;
  }
  return null;
};

/** The waiting work below a group (the sum of its entries' badges). */
const badgeSumOf = (items: readonly NavigationItem<string>[]): number =>
  items.reduce((sum, item) => sum + (isNavigationGroup(item) ? badgeSumOf(item.children) : (item.badge ?? 0)), 0);

/** A group drawn as one entry on the menu's last level. */
const asEntry = (group: NavigationGroup<string>): NavigationItem<string> => {
  const href = firstPageOf(group);
  if (href === null) return group;
  const badge = badgeSumOf(group.children);
  return {
    key: group.key,
    label: group.label,
    ...(group.icon ? { icon: group.icon } : {}),
    ...(group.linkProps ? { linkProps: group.linkProps } : {}),
    href,
    ...(group.href !== undefined ? {} : { exact: true }),
    ...(badge > 0 ? { badge } : {}),
  } as NavigationLeaf<string>;
};

/**
 * The tree the menu draws with `depth` levels (`depth` < 1 or absent: unchanged): a group on level `depth` becomes an
 * entry to its own page, else its first page; its waiting counts add up on it. A group without any in-app page stays a
 * group. Returns the same array when nothing changes.
 */
export const limitNavigationDepth = <TEntity extends string>(
  items: readonly NavigationItem<TEntity>[],
  depth: number | undefined
): readonly NavigationItem<TEntity>[] => {
  if (depth === undefined || depth < 1) return items;
  const limit = (list: readonly NavigationItem<string>[], level: number): readonly NavigationItem<string>[] => {
    let changed = false;
    const next = list.map(item => {
      if (!isNavigationGroup(item)) return item;
      if (level >= depth - 1) {
        const entry = asEntry(item);
        if (entry !== item) changed = true;
        return entry;
      }
      const children = limit(item.children, level + 1);
      if (children === item.children) return item;
      changed = true;
      return { ...item, children };
    });
    return changed ? next : list;
  };
  return limit(items as readonly NavigationItem<string>[], 0) as readonly NavigationItem<TEntity>[];
};

/**
 * The menu's active entry for a menu of `depth` levels: the active entry of the whole tree when the menu draws it,
 * else the drawn entry above it (`beneath: true`; the route is one of its sub-pages).
 */
export const menuActiveOf = <TEntity extends string>(
  active: ActiveNavigation<TEntity> | null,
  depth: number | undefined
): ShellMenuActive<TEntity> | null => {
  if (!active || depth === undefined || depth < 1 || active.groups.length < depth) return active;
  const drawn = active.groups[depth - 1] as NavigationGroup<TEntity>;
  if (firstPageOf(drawn as NavigationGroup<string>) === null) return active;
  return { item: drawn, groups: active.groups.slice(0, depth - 1), beneath: true };
};
