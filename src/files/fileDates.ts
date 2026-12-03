// The dates of the file lists as the Finder writes them (board RB DS-15): "Today, 09:12", "Yesterday, 21:52", else the
// date with its time ("30.11.2026, 22:15"); the Created column the day only. Pure: no React.
import { parseDddDateTime } from '@mgamadeus/ddd-web/contract';

import { uiDateTimeFormat, uiRelativeTimeFormat } from '../i18n/format.ts';
import { EMPTY_MARKER, formatDate, formatDateTime } from '../logic/pure/format.ts';

const DAY_MS = 24 * 3600 * 1000;

/** Midnight of a date in the viewer's zone, as a time value. */
const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** `today` → `Today` (the word starts the cell). */
const capitalise = (text: string, locale?: string): string => (text === '' ? text : text.charAt(0).toLocaleUpperCase(locale) + text.slice(1));

export interface FileDateOptions {
  /** The present (tests); default now. */
  now?: number;
  /** An explicit `Intl` locale; absent = the UI language. */
  locale?: string;
}

/**
 * A backend date-time in a file list: "Today, 09:12" and "Yesterday, 21:52" (the UI language's own words), else the
 * date with its time. Empty → "—"; an unparsable value is shown as stored.
 */
export const fileDateTimeLabelOf = (value: string | null | undefined, { now = Date.now(), locale }: FileDateOptions = {}): string => {
  if (!value) return EMPTY_MARKER;
  const date = parseDddDateTime(value);
  if (!date) return value;
  const days = Math.round((startOfDay(date) - startOfDay(new Date(now))) / DAY_MS);
  if (days === 0 || days === -1) {
    const day = capitalise(uiRelativeTimeFormat({ numeric: 'auto' }, locale).format(days, 'day'), locale);
    const time = uiDateTimeFormat({ timeStyle: 'short' }, locale).format(date);
    return `${day}, ${time}`;
  }
  return formatDateTime(value, EMPTY_MARKER, locale);
};

/** The day only (the Created column; its time is the tooltip): "Today", "Yesterday", else the date. */
export const fileDateLabelOf = (value: string | null | undefined, { now = Date.now(), locale }: FileDateOptions = {}): string => {
  if (!value) return EMPTY_MARKER;
  const date = parseDddDateTime(value);
  if (!date) return value;
  const days = Math.round((startOfDay(date) - startOfDay(new Date(now))) / DAY_MS);
  if (days === 0 || days === -1) return capitalise(uiRelativeTimeFormat({ numeric: 'auto' }, locale).format(days, 'day'), locale);
  return formatDate(value, EMPTY_MARKER, locale);
};
