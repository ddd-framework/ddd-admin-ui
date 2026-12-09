// The classes of the side menu's parts that read the host's display options: the group caret in the list, the rail's
// tooltips and its flyout headings and heading rule. Pure (the list and the rail draw with them; the tests read them).
import { cn } from '../primitives/cn.ts';
import type { ShellNavDisplay } from './shellContext.ts';

type DisplayOptions = Pick<
  ShellNavDisplay,
  | 'groupCaretClassName'
  | 'railTooltipClassName'
  | 'railFlyoutHeadingClassName'
  | 'railFlyoutHeadingSeparator'
  | 'railFlyoutHeadingSeparatorClassName'
  | 'railFlyoutItemClassName'
  | 'railFlyoutActiveItemClassName'
>;

const FLYOUT_HEADING_CLASS = 'text-xs font-medium text-muted-foreground';

/** A group's caret in the list: turned while the group is open, then the host's `groupCaretClassName`. */
export const navGroupCaretClassOf = (display: DisplayOptions, open: boolean): string =>
  cn('size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180', display.groupCaretClassName);

/** A rail icon's tooltip: the host's `railTooltipClassName` (after the tooltip's own classes). */
export const railTooltipClassOf = (display: DisplayOptions): string | undefined => display.railTooltipClassName;

/** A group heading in a rail flyout drawn as text. */
export const railFlyoutHeadingClassOf = (display: DisplayOptions): string => cn(FLYOUT_HEADING_CLASS, display.railFlyoutHeadingClassName);

/** A group heading in a rail flyout drawn as a link (`railGroupPageRow={false}`): an entry and a heading at once. */
export const railFlyoutHeadingLinkClassOf = (display: DisplayOptions, current: boolean): string =>
  cn(
    FLYOUT_HEADING_CLASS,
    current && 'bg-tint-strong font-semibold text-foreground',
    display.railFlyoutItemClassName,
    current && display.railFlyoutActiveItemClassName,
    display.railFlyoutHeadingClassName
  );

/** The rule under a flyout's heading: its classes, or `null` when the host turned it off. */
export const railFlyoutHeadingSeparatorOf = (display: DisplayOptions): { className: string | undefined } | null =>
  display.railFlyoutHeadingSeparator === false ? null : { className: display.railFlyoutHeadingSeparatorClassName };
