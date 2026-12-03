'use client';

import { useFormatLocale } from '../i18n/formatLocale.ts';
import { formatDateTime } from '../logic/pure/format.ts';
import { cn } from '../primitives/cn.ts';
import { fileDateLabelOf, fileDateTimeLabelOf } from './fileDates.ts';
import { personShortNameOf } from './fileNameParts.ts';

/** The cells the file lists share (table and compact list, boards RB DS-14 / DS-15). */

/** "Today, 09:12", "Yesterday, 21:52", else date and time (`dateOnly`: the day, its time as the tooltip). */
export const FileDateText = ({ value, dateOnly = false, className }: { value: string | null | undefined; dateOnly?: boolean; className?: string }) => {
  const locale = useFormatLocale();
  const text = dateOnly ? fileDateLabelOf(value, { locale }) : fileDateTimeLabelOf(value, { locale });
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)} title={dateOnly && value ? formatDateTime(value, '', locale) : undefined}>
      {text}
    </span>
  );
};

/** The extension in lower case and monospace; "—" without one (a folder, a provider's document). */
export const FileExtensionText = ({ extension, className }: { extension: string | null | undefined; className?: string }) => {
  const text = (extension ?? '').trim().replace(/^\./, '').toLowerCase();
  return <span className={cn('font-mono text-xs whitespace-nowrap text-muted-foreground', className)}>{text === '' ? '—' : text}</span>;
};

/** A person by the first name; the full text (with "on behalf of") as the tooltip; "—" without one. */
export const FilePersonText = ({ name, full, className }: { name: string | null | undefined; full?: string | null; className?: string }) => {
  const short = personShortNameOf(name);
  return (
    <span className={cn('block truncate whitespace-nowrap text-muted-foreground', className)} title={full ?? name ?? undefined}>
      {short === '' ? '—' : short}
    </span>
  );
};
