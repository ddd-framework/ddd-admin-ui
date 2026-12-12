// The side menu's arrow keys: ↓ ↑ the next / previous visible row, Home / End the first / last; → on a closed group
// opens it, on an open group moves to its first entry; ← on an open group closes it, on an entry moves to its group.
// The decision is pure (`shellNavKeyAction` over the visible rows); `moveShellNavFocus` reads the rows from the DOM
// (`data-nav-row`, `data-nav-depth`, the group's toggle `data-nav-group-toggle`) and acts.

/** A visible row of the list as the arrow keys see it. */
export interface ShellNavKeyRow {
  /** 0 for the top level. */
  depth: number;
  /** A group row (it has a toggle). */
  group: boolean;
  /** The group is open. */
  expanded: boolean;
}

/** What a key does: move the focus to a row, toggle a row's group, or nothing (the key keeps its own meaning). */
export type ShellNavKeyAction = { focus: number } | { toggle: number } | null;

/** The keys the list handles. */
export const SHELL_NAV_KEYS: readonly string[] = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowRight', 'ArrowLeft'];

/** The action of `key` on the row at `index` of the visible `rows` (in tree order). */
export const shellNavKeyAction = (rows: readonly ShellNavKeyRow[], index: number, key: string): ShellNavKeyAction => {
  const row = rows[index];
  if (!row) return null;
  switch (key) {
    case 'ArrowDown':
      return index + 1 < rows.length ? { focus: index + 1 } : null;
    case 'ArrowUp':
      return index > 0 ? { focus: index - 1 } : null;
    case 'Home':
      return rows.length > 0 ? { focus: 0 } : null;
    case 'End':
      return rows.length > 0 ? { focus: rows.length - 1 } : null;
    case 'ArrowRight': {
      if (!row.group) return null;
      if (!row.expanded) return { toggle: index };
      const next = rows[index + 1];
      return next && next.depth > row.depth ? { focus: index + 1 } : null;
    }
    case 'ArrowLeft': {
      if (row.group && row.expanded) return { toggle: index };
      for (let candidate = index - 1; candidate >= 0; candidate -= 1) {
        if ((rows[candidate]?.depth ?? 0) < row.depth) return { focus: candidate };
      }
      return null;
    }
    default:
      return null;
  }
};

const TEXT_ENTRY_SELECTOR = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** The toggle of a group row: the row itself (a group without a page) or the caret beside its link. */
const toggleOf = (row: HTMLElement): HTMLElement | null => {
  if (row.hasAttribute('data-nav-group-toggle')) return row;
  return row.parentElement?.querySelector<HTMLElement>(':scope > [data-nav-group-toggle]') ?? null;
};

/** The row a focused element belongs to: the row itself, or the row beside a focused caret. */
const rowOf = (element: Element): HTMLElement | null => {
  const row = element.closest<HTMLElement>('[data-nav-row]');
  if (row) return row;
  const toggle = element.closest<HTMLElement>('[data-nav-group-toggle]');
  return toggle?.parentElement?.querySelector<HTMLElement>(':scope > [data-nav-row]') ?? null;
};

/** The rows a person can see, top to bottom (the rows of a closed group are inert). */
export const visibleShellNavRows = (list: Element): HTMLElement[] =>
  Array.from(list.querySelectorAll<HTMLElement>('[data-nav-row]')).filter(row => row.closest('[inert]') === null);

/**
 * Moves the focus in the list for `key` pressed on `target`; returns whether the key was handled (the caller prevents
 * its default then). Modified keys and text fields are not the list's.
 */
export const moveShellNavFocus = (
  list: Element,
  key: string,
  target: EventTarget | null,
  modifiers: { altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }
): boolean => {
  if (!SHELL_NAV_KEYS.includes(key)) return false;
  if (modifiers.altKey || modifiers.ctrlKey || modifiers.metaKey || modifiers.shiftKey) return false;
  if (typeof Element === 'undefined' || !(target instanceof Element) || target.closest(TEXT_ENTRY_SELECTOR)) return false;
  const row = rowOf(target);
  if (!row) return false;
  const rows = visibleShellNavRows(list);
  const index = rows.indexOf(row);
  if (index < 0) return false;
  const action = shellNavKeyAction(
    rows.map(element => {
      const group = element.getAttribute('data-nav-row') === 'group';
      return {
        depth: Number(element.getAttribute('data-nav-depth') ?? 0),
        group,
        expanded: group && toggleOf(element)?.getAttribute('aria-expanded') === 'true',
      };
    }),
    index,
    key
  );
  if (!action) return false;
  if ('focus' in action) {
    rows[action.focus]?.focus();
    return true;
  }
  toggleOf(rows[action.toggle] as HTMLElement)?.click();
  return true;
};
