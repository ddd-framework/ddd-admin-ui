"use client"

import * as React from "react"
import { cn } from "./cn.ts"
import { CheckIcon, MinusIcon } from "lucide-react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // The box is the only cue (0.12): a 1.5 px edge (`--control-check-edge`, ≥ 3 : 1), on = the check fill
        // (`--control-check`; ink in the pill look, the action fill by default), the one focus ring.
        "peer size-[18px] shrink-0 rounded-[6px] border-[1.5px] border-control-check-edge transition-[background-color,border-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-control-check data-[state=checked]:bg-control-check data-[state=checked]:text-control-check-foreground data-[state=indeterminate]:border-control-check data-[state=indeterminate]:bg-control-check data-[state=indeterminate]:text-control-check-foreground",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        {props.checked === "indeterminate" ? (
          <MinusIcon className="size-3.5" strokeWidth={3} />
        ) : (
          <CheckIcon className="size-3.5" strokeWidth={3} />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
