'use client';

import { Check, Columns3, RotateCcw } from 'lucide-react';
import { useTranslate } from '../i18n/useTranslate.ts';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu.tsx';
import { FILE_LIST_COLUMN_LABELS, type FileListColumn } from './fileListPreferences.ts';

export interface FileColumnMenuProps {
  /** The columns the view offers, in its order (`name` is always shown). */
  columns: readonly FileListColumn[];
  /** The columns shown now. */
  visible: readonly FileListColumn[];
  /** The person's choice, `null` = back to the view's default columns ("Default columns"). */
  onChange: (columns: readonly FileListColumn[] | null) => void;
}

/** The menu's surface (board RB DS-15: popover 236 px, radius 18). */
const MENU_CLASS = 'w-[236px] rounded-[18px] p-1.5';
/** A row of the menu: 34 px, radius 12. */
const ROW_CLASS = 'h-[34px] rounded-xl py-0 text-[13.5px] font-medium';

/** The checkbox drawn in a row (the item is the control; this only shows its state). */
const CheckMark = ({ checked }: { checked: boolean }) => (
  <span
    aria-hidden
    className={cn(
      'inline-flex size-[18px] shrink-0 items-center justify-center rounded-[6px]',
      checked ? 'bg-control-check text-control-check-foreground' : 'border-[1.5px] border-control-check-edge'
    )}
  >
    {checked && <Check className="size-3 stroke-3" />}
  </span>
);

/** The menu's entries: a heading, one checkbox row per column (Name locked, "always"), "Default columns". */
export const FileColumnMenuItems = ({ columns, visible, onChange }: FileColumnMenuProps) => {
  const { t } = useTranslate();
  const shown = new Set(visible);
  const toggle = (column: FileListColumn, checked: boolean) => {
    const next = new Set(shown);
    if (checked) next.add(column);
    else next.delete(column);
    onChange(columns.filter(candidate => candidate === 'name' || next.has(candidate)));
  };
  return (
    <>
      <DropdownMenuLabel className="px-3 pt-2 pb-1.5 text-xs font-semibold text-muted-foreground">{t('Columns', { context: 'file-columns' })}</DropdownMenuLabel>
      {columns.map(column => {
        const locked = column === 'name';
        const { label, context } = FILE_LIST_COLUMN_LABELS[column];
        return (
          <DropdownMenuCheckboxItem
            key={column}
            checked={locked || shown.has(column)}
            disabled={locked}
            // the menu stays open while columns are switched on and off
            onSelect={event => event.preventDefault()}
            onCheckedChange={checked => toggle(column, checked === true)}
            className={cn(ROW_CLASS, 'gap-2.5 pl-3 [&>span:first-child]:hidden', locked && 'data-[disabled]:opacity-60')}
          >
            <CheckMark checked={locked || shown.has(column)} />
            <span className="min-w-0 flex-1 truncate">{context ? t(label, { context }) : t(label)}</span>
            {locked && <span className="pl-4 text-xs text-muted-foreground">{t('always', { context: 'file-columns' })}</span>}
          </DropdownMenuCheckboxItem>
        );
      })}
      <DropdownMenuSeparator />
      <DropdownMenuItem className={ROW_CLASS} onSelect={() => onChange(null)}>
        <RotateCcw />
        {t('Default columns')}
      </DropdownMenuItem>
    </>
  );
};

/** The column button of the toolbar (list and compact list only): opens the column menu. */
export const FileColumnsButton = (props: FileColumnMenuProps) => {
  const { t } = useTranslate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="secondary" size="icon" className="rounded-full" aria-label={t('Columns', { context: 'file-columns' })} title={t('Columns', { context: 'file-columns' })}>
          <Columns3 />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={MENU_CLASS}>
        <FileColumnMenuItems {...props} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export interface FileColumnMenuAtPointProps extends FileColumnMenuProps {
  /** Where the menu opens (a right click on the header, viewport pixels); `null` = closed. */
  anchor: { x: number; y: number } | null;
  onClose: () => void;
}

/** The column menu at the pointer: a right click on a list's header. */
export const FileColumnMenuAtPoint = ({ anchor, onClose, ...props }: FileColumnMenuAtPointProps) => (
  <DropdownMenu open={anchor !== null} onOpenChange={open => !open && onClose()}>
    <DropdownMenuTrigger asChild>
      <span
        aria-hidden
        tabIndex={-1}
        data-agent-skip=""
        style={{ position: 'fixed', left: anchor?.x ?? 0, top: anchor?.y ?? 0, width: 1, height: 1, pointerEvents: 'none' }}
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" sideOffset={2} collisionPadding={8} className={MENU_CLASS} onCloseAutoFocus={event => event.preventDefault()}>
      <FileColumnMenuItems {...props} />
    </DropdownMenuContent>
  </DropdownMenu>
);
