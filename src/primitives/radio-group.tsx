"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { cn } from "./cn.ts"

/** A group of radio buttons (one value of a few, shown at once in a form). One tab stop, arrows move the choice. */
function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-2.5", className)} {...props} />
}

/**
 * One radio: a 18 px circle with the 1.5 px check edge (`--control-check-edge`, ≥ 3 : 1); picked = a ring of the check
 * fill (`--control-check`) around the centre; the one focus ring. Pair it with a `Label htmlFor`.
 */
function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "peer relative size-[18px] shrink-0 rounded-full border-[1.5px] border-control-check-edge transition-[border-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-[5px] data-[state=checked]:border-control-check",
        className
      )}
      {...props}
    />
  )
}

export { RadioGroup, RadioGroupItem }
