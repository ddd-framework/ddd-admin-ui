import type { RefObject } from 'react';

/**
 * Where a `FormDrawer` puts the focus: a ref to the element, or a CSS selector (inside the drawer for the initial
 * focus, in the document for the focus on close).
 */
export type DrawerFocusTarget = RefObject<HTMLElement | null> | string;

interface FocusableLike {
  focus: (options?: FocusOptions) => void;
  isConnected?: boolean;
}

interface QueryRootLike {
  querySelector: (selector: string) => unknown;
}

const isFocusable = (candidate: unknown): candidate is FocusableLike =>
  typeof candidate === 'object' && candidate !== null && typeof (candidate as { focus?: unknown }).focus === 'function';

/**
 * The element a focus target names, or `null` (no target, an empty ref, no match, an invalid selector, an element no
 * longer in the document): the caller then leaves the focus to the dialog library's default.
 */
export const drawerFocusElementOf = <TElement = HTMLElement>(
  target: DrawerFocusTarget | undefined,
  root: QueryRootLike | null | undefined
): TElement | null => {
  if (target === undefined) return null;
  let candidate: unknown;
  if (typeof target === 'string') {
    if (!root || target.trim() === '') return null;
    try {
      candidate = root.querySelector(target);
    } catch {
      // an invalid selector is no target
      return null;
    }
  } else {
    candidate = target.current;
  }
  if (!isFocusable(candidate) || candidate.isConnected === false) return null;
  return candidate as TElement;
};
