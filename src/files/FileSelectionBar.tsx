'use client';

import { X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { useTranslate } from '../i18n/useTranslate.ts';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { usePortalContainer } from '../primitives/portal.tsx';
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.tsx';

/** One action of the selection bar (already translated). */
export interface FileSelectionBarAction {
  key: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Why it is switched off (the tooltip). */
  disabledReason?: string;
  /** The action runs (a ZIP is prepared): a spinner, switched off. */
  loading?: boolean;
  destructive?: boolean;
}

export interface FileSelectionBarProps {
  /** Selected entries; the bar shows from one on. */
  count: number;
  actions: readonly FileSelectionBarAction[];
  onClear: () => void;
  className?: string;
}

/**
 * The floating bar of a selection (board DS-19): bottom centre over the list, on the popover surface with the
 * strongest shadow; the yellow counter, "selected", the actions as ghost buttons, × clears. Drawn in the portal
 * container, so no transformed ancestor moves it.
 */
export const FileSelectionBar = ({ count, actions, onClear, className }: FileSelectionBarProps) => {
  const { t } = useTranslate();
  const container = usePortalContainer();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || count === 0) return null;
  const bar = (
    <div
      role="toolbar"
      aria-label={t('Selection', { context: 'file-selection' })}
      data-control-surface="flat"
      className={cn(
        'fixed bottom-[var(--file-selection-bar-offset,calc(22px_+_var(--floating-foot-inset,0px)))] left-1/2 z-(--layer-sticky) flex h-[52px] max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1.5 overflow-x-auto rounded-[26px] bg-popover pr-2 pl-2.5 whitespace-nowrap text-popover-foreground shadow-xl ring-1 ring-foreground/5',
        className
      )}
    >
      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-counter px-2 text-[13px] font-extrabold text-counter-foreground tabular-nums" aria-live="polite">
        {count}
      </span>
      <span className="text-[13.5px] font-bold">{t('selected', { context: 'file-selection' })}</span>
      <span aria-hidden className="mx-1.5 h-[22px] w-px bg-border" />
      {actions.map(action => {
        const button = (
          <Button
            key={action.key}
            type="button"
            variant="ghost"
            size="sm"
            className={cn('rounded-full text-[13px] font-semibold', action.destructive && 'text-destructive hover:text-destructive')}
            onClick={action.onClick}
            disabled={action.disabled || action.loading}
            loading={action.loading}
          >
            {!action.loading && action.icon}
            {action.label}
          </Button>
        );
        return action.disabled && action.disabledReason ? (
          <Tooltip key={action.key}>
            <TooltipTrigger asChild>
              <span className="inline-flex" tabIndex={-1}>
                {button}
              </span>
            </TooltipTrigger>
            <TooltipContent>{action.disabledReason}</TooltipContent>
          </Tooltip>
        ) : (
          button
        );
      })}
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label={t('Clear the selection')} title={t('Clear the selection')} onClick={onClear}>
        <X />
      </Button>
    </div>
  );
  return createPortal(bar, container ?? document.body);
};
