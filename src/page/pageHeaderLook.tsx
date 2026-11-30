'use client';

import { createContext, type ReactNode, useContext } from 'react';

/** Host-wide look of the page headers (`PageHeader`, `DetailHeader`, and every block that draws them). */
export interface PageHeaderLook {
  /**
   * The eyebrow over a page title that passes none of its own (`undefined`); typically the navigation group of the
   * current page, set by the area shell. A header's own `eyebrow={null}` hides it.
   */
  eyebrow?: ReactNode;
  /**
   * Detail and form headers (`DetailHeader`): `center` (default: back left, title on the page's centre line, aside
   * right) or `start` (title left beside the back button, aside right).
   */
  detailAlign?: 'center' | 'start';
}

const PageHeaderLookContext = createContext<PageHeaderLook>({});

/** Sets the header look for everything below (an area shell, a page). Nested providers merge over the outer one. */
export const PageHeaderLookProvider = ({ value, children }: { value: PageHeaderLook; children: ReactNode }) => {
  const outer = useContext(PageHeaderLookContext);
  return <PageHeaderLookContext.Provider value={{ ...outer, ...value }}>{children}</PageHeaderLookContext.Provider>;
};

/** The nearest header look (empty outside a provider: no default eyebrow, centred detail headers). */
export const usePageHeaderLook = (): PageHeaderLook => useContext(PageHeaderLookContext);

/** A header's eyebrow: its own when given (`null` hides), else the look's default. */
export const useResolvedEyebrow = (own: ReactNode | null | undefined): ReactNode => {
  const look = usePageHeaderLook();
  if (own === null) return null;
  return own ?? look.eyebrow ?? null;
};
