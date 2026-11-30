'use client';

import { createContext, useContext } from 'react';

/**
 * Set by the list card of a flowing list page (`EntityListPage` without `fill`): its tables put their header in a strip
 * that sticks below the chrome (`stickyHeader="page"` at `var(--nav-h)`) while the window scrolls. A table's own
 * `stickyHeader` / `stickyHeaderTop` win.
 */
export const ListPageScrollContext = createContext(false);

/** `true` inside the list card of a flowing list page. */
export const useListPageScroll = () => useContext(ListPageScrollContext);
