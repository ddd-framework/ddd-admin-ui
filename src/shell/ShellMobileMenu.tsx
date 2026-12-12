'use client';

import { Menu } from 'lucide-react';
import { Direction } from 'radix-ui';
import { type PointerEvent as ReactPointerEvent, type ReactNode, type Ref, type RefObject, useEffect, useRef } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import type { ActiveNavigation, NavigationItem } from '../logic/pure/navigation.ts';
import { cn } from '../primitives/cn.ts';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '../primitives/sheet.tsx';
import { bottomSheetDragOffset, shouldCloseBottomSheetAfterDrag } from './bottomSheetDrag.ts';
import { type ShellMenuSheetHostLevel, ShellMenuSheetLevels } from './ShellMenuSheetLevels.tsx';
import { ShellNavList } from './ShellNavList.tsx';

/** Where the phone menu opens: `start` a drawer from the inline-start edge (default), `bottom` a bottom sheet. */
export type ShellMobileMenuSide = 'start' | 'bottom';

export interface ShellMenuButtonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The id of the menu's content (`aria-controls`). */
  controls?: string;
  className?: string;
  /** The button element (`AppShell` passes it on as the menu's `returnFocusRef`). */
  ref?: Ref<HTMLButtonElement>;
}

/** The round menu button of the top bar below `lg`: it opens the mobile menu. Hidden from `lg` (the sidebar shows). */
export const ShellMenuButton = ({ open, onOpenChange, controls, className, ref }: ShellMenuButtonProps) => {
  const { t } = useTranslate();
  return (
    <button
      ref={ref}
      type="button"
      aria-label={t('Open navigation')}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      data-shell-menu-button=""
      data-agent-skip=""
      onClick={() => onOpenChange(!open)}
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-tint hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden',
        className
      )}
    >
      <Menu aria-hidden className="size-4" />
    </button>
  );
};

/** The attributes a host's own menu trigger takes so it is named as the menu's opener and gets the focus back. */
export interface ShellMenuTriggerProps {
  /** A callback ref (fits any element: a button, a link, a host component forwarding its ref). */
  ref: (element: HTMLElement | null) => void;
  'aria-haspopup': 'dialog';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  'data-shell-menu-button': '';
}

/** What `AppShell mobileMenuButton` as a function receives: the menu's state, its toggle and the trigger's attributes. */
export interface ShellMenuButtonRenderProps {
  open: boolean;
  toggle: () => void;
  /** Spread on the host's button: `aria-expanded`, `aria-controls`, `aria-haspopup` and the ref the focus returns to. */
  triggerProps: ShellMenuTriggerProps;
}

/** A host's own phone menu trigger: a button element (it toggles the menu) or a function of the menu's state. */
export type ShellMobileMenuButton = ReactNode | ((props: ShellMenuButtonRenderProps) => ReactNode);

export interface ShellMobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly NavigationItem<string>[];
  active: ActiveNavigation<string> | null;
  pathname: string | null;
  id?: string;
  /** The navigation landmark's name (default "Main"). */
  label?: string;
  /** Over the list (the brand, a scope selector). */
  header?: ReactNode;
  /** Under the list (the account, sign out). */
  footer?: ReactNode;
  className?: string;
  /** Classes of the header row (it is `--nav-h` tall: a host whose banner makes `--nav-h` taller sets `h-14`). */
  headerClassName?: string;
  /** Classes of the overlay behind the sheet. */
  overlayClassName?: string;
  /**
   * The close button instead of the default one (top end corner): a button element, wrapped so that it closes the
   * menu; give it an accessible name. `false`: no close button (Escape and the overlay still close).
   */
  closeButton?: ReactNode | false;
  /** Extra classes of the `<nav>` holding the list. */
  navClassName?: string;
  /** Extra classes of the footer. */
  footerClassName?: string;
  /** A description of the menu for assistive technology, wired as the dialog's `aria-describedby` (not shown). */
  description?: ReactNode;
  /**
   * `start` (default): a drawer from the inline-start edge. `bottom`: a bottom sheet over a scrim with a drag handle
   * (a drag down closes it), at most 85 % of the screen high, clear of the safe-area insets.
   */
  side?: ShellMobileMenuSide;
  /** Extra classes of the bottom sheet's drag handle (the bar; `side="bottom"` only). */
  handleClassName?: string;
  /**
   * Where the focus goes when the menu closes (its trigger; `AppShell` passes its menu button or the host's trigger).
   * Absent: Radix's default, which focuses nothing without a Radix trigger.
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /**
   * One level at a time: the first level lists `hostLevels` and the top entries, a group as a row that opens its entries
   * under a head with a back button (opened on a page inside a group, it starts there). Default `false`: the whole list.
   */
  levels?: boolean;
  /** The host's own levels on the first level (a project list), with `levels`. */
  hostLevels?: readonly ShellMenuSheetHostLevel[];
}

// the slide in and out stays off with reduced motion (the scrim still fades); per state, as specific as the slide
const MENU_MOTION_CLASS = 'motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none';

const BOTTOM_SHEET_CLASS =
  'max-h-[85svh] gap-0 rounded-t-2xl bg-card p-0 pb-[env(safe-area-inset-bottom)] ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)] lg:hidden';

/** The bottom sheet's drag handle: the sheet follows a pointer dragged down; released far enough it closes. */
const BottomSheetHandle = ({ onClose, className }: { onClose: () => void; className?: string }) => {
  const drag = useRef<{ pointerId: number; startY: number; sheet: HTMLElement | null } | null>(null);
  const moveSheet = (offset: number) => {
    const sheet = drag.current?.sheet;
    if (!sheet) return;
    sheet.style.transform = offset > 0 ? `translateY(${offset}px)` : '';
    sheet.style.transition = offset > 0 ? 'none' : '';
  };
  const end = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const distance = event.clientY - current.startY;
    const close = !cancelled && shouldCloseBottomSheetAfterDrag(distance, current.sheet?.offsetHeight ?? 0);
    moveSheet(0);
    drag.current = null;
    if (close) onClose();
  };
  return (
    <div
      aria-hidden
      data-shell-mobile-menu-handle=""
      className="flex shrink-0 cursor-grab touch-none justify-center pt-2 pb-1 active:cursor-grabbing"
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.current = { pointerId: event.pointerId, startY: event.clientY, sheet: event.currentTarget.closest<HTMLElement>('[data-shell-mobile-menu]') };
      }}
      onPointerMove={event => {
        if (drag.current?.pointerId !== event.pointerId) return;
        moveSheet(bottomSheetDragOffset(event.clientY - drag.current.startY));
      }}
      onPointerUp={event => end(event, false)}
      onPointerCancel={event => end(event, true)}
    >
      <span className={cn('h-1.5 w-10 rounded-full bg-tint-strong', className)} />
    </div>
  );
};

/**
 * The navigation below `lg`: a sheet from the inline-start edge (left, right in RTL), or with `side="bottom"` a bottom
 * sheet with a drag handle, with every entry one tap away, a header and a footer slot. Escape, the scrim and the close
 * button close it; the focus stays inside while it is open. A followed link closes it, so does a route change; the focus returns to the menu button.
 * A dialog with its own name ("Navigation") holding a `<nav>` landmark.
 */
export const ShellMobileMenu = ({
  open,
  onOpenChange,
  items,
  active,
  pathname,
  id,
  label,
  header,
  footer,
  className,
  headerClassName,
  overlayClassName,
  closeButton,
  navClassName,
  footerClassName,
  description,
  side: menuSide = 'start',
  handleClassName,
  returnFocusRef,
  levels = false,
  hostLevels,
}: ShellMobileMenuProps) => {
  const { t } = useTranslate();
  const startSide = Direction.useDirection() === 'rtl' ? 'right' : 'left';
  const bottom = menuSide === 'bottom';
  // a route change (a link, back / forward) closes the menu
  const lastPathname = useRef(pathname);
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    onOpenChange(false);
  }, [pathname, onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        id={id}
        side={bottom ? 'bottom' : startSide}
        // without a description the dialog has none (Radix would warn); with one Radix wires it
        {...(description === undefined || description === null ? { 'aria-describedby': undefined } : {})}
        data-shell-mobile-menu=""
        // navigation chrome: a navigation closes it, so the navigation guard does not count it as an open overlay
        overlayKind={null}
        data-shell-mobile-menu-side={bottom ? 'bottom' : undefined}
        // a modal dialog for assistive technology too (Radix hides the rest of the page, but sets no aria-modal)
        aria-modal
        className={cn(bottom ? BOTTOM_SHEET_CLASS : 'w-72 gap-0 bg-card p-0 lg:hidden', MENU_MOTION_CLASS, className)}
        overlayClassName={overlayClassName}
        showCloseButton={closeButton === undefined}
        {...(returnFocusRef
          ? {
              onCloseAutoFocus: (event: Event) => {
                const target = returnFocusRef.current;
                if (!target?.isConnected) return;
                event.preventDefault();
                target.focus({ preventScroll: true });
              },
            }
          : {})}
      >
        {bottom && <BottomSheetHandle onClose={() => onOpenChange(false)} className={handleClassName} />}
        <SheetTitle className="sr-only">{t('Navigation')}</SheetTitle>
        {description !== undefined && description !== null && <SheetDescription className="sr-only">{description}</SheetDescription>}
        {header && <div className={cn('flex h-(--nav-h) shrink-0 items-center gap-2 border-b px-4 pe-12', headerClassName)}>{header}</div>}
        <nav
          aria-label={label ?? t('Main', { context: 'navigation' })}
          className={navClassName ? cn('min-h-0 flex-1 overflow-y-auto px-2 py-4', navClassName) : 'min-h-0 flex-1 overflow-y-auto px-2 py-4'}
        >
          {levels ? (
            <ShellMenuSheetLevels items={items} active={active} pathname={pathname} hostLevels={hostLevels} onClose={() => onOpenChange(false)} />
          ) : (
            <ShellNavList items={items} active={active} pathname={pathname} onNavigate={() => onOpenChange(false)} />
          )}
        </nav>
        {footer && <div className={footerClassName ? cn('shrink-0 space-y-2 border-t p-3', footerClassName) : 'shrink-0 space-y-2 border-t p-3'}>{footer}</div>}
        {closeButton !== undefined && closeButton !== false && <SheetClose asChild>{closeButton}</SheetClose>}
      </SheetContent>
    </Sheet>
  );
};
