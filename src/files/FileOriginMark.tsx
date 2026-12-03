'use client';

import { Copy } from 'lucide-react';

import { cn } from '../primitives/cn.ts';
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.tsx';
import type { FileView } from './fileView.ts';

/**
 * Where a copy came from (`FileView.originLabel`, "Copy from Google Drive") as a quiet icon after the name, the text
 * in its tooltip and its accessible name — instead of a second badge on every row. Nothing without an origin.
 */
export const FileOriginMark = ({ file, className }: { file: Pick<FileView, 'originLabel'>; className?: string }) => {
  if (!file.originLabel) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the tooltip must open by keyboard too */}
        <span
          tabIndex={0}
          role="img"
          aria-label={file.originLabel}
          data-row-action-ignore
          className={cn('inline-flex shrink-0 items-center text-muted-foreground outline-none focus-visible:text-foreground', className)}
        >
          <Copy aria-hidden className="size-3.5" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{file.originLabel}</TooltipContent>
    </Tooltip>
  );
};
