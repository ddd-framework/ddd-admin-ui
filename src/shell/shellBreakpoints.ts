'use client';

import { useCallback, useSyncExternalStore } from 'react';

// The breakpoints of the adaptive shell (`AppShell navLayout="adaptive"`): a phone up to 767 px (no sidebar; the menu
// opens from the top bar's button or the bottom bar's pill), a tablet from 768 to 1024 px (the icon rail always; its
// control opens the whole menu over the page), a desktop from 1025 px (the column or the rail, remembered). The standard
// shell keeps its one breakpoint, `SHELL_DESKTOP_QUERY` (`lg`, 64rem).

/** Phones: up to 767 px. */
export const SHELL_PHONE_QUERY = '(width < 768px)';
/** Tablets: 768 to 1024 px. */
export const SHELL_TABLET_QUERY = '(768px <= width < 1025px)';
/** Desktops of the adaptive shell: from 1025 px. */
export const SHELL_ADAPTIVE_DESKTOP_QUERY = '(width >= 1025px)';
/** From the tablet up: where the adaptive shell shows its sidebar and its collapse shortcut works. */
export const SHELL_TABLET_UP_QUERY = '(width >= 768px)';

const matchesOnServer = () => false;

/**
 * Whether `query` matches, following changes; `false` on the server and while hydrating (the server HTML is the same
 * for every width), the browser's answer right after. `null` never matches.
 */
export const useShellMediaQuery = (query: string | null): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (query === null || typeof window === 'undefined' || !window.matchMedia) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );
  const read = useCallback(() => (query !== null && typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches), [query]);
  return useSyncExternalStore(subscribe, read, matchesOnServer);
};
