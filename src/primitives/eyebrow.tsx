import type * as React from "react"

import { cn } from "./cn.ts"

/**
 * The small line over a title (a page's area, a card's topic): upper case, wide letter spacing, the brand ink, led
 * by the organic brand mark. Decorative text stays short ("Base data · 214 campaigns").
 */
function Eyebrow({
  className,
  mark = true,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  /** The blob mark before the text (default on). */
  mark?: boolean
}) {
  return (
    <span
      data-slot="eyebrow"
      className={cn(
        "inline-flex min-w-0 items-center gap-2 text-xs leading-4 font-bold tracking-[0.14em] text-brand-ink uppercase",
        className
      )}
      {...props}
    >
      {mark && <span aria-hidden className="shape-blob h-[9px] w-[11px] shrink-0 bg-brand" />}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  )
}

export { Eyebrow }
