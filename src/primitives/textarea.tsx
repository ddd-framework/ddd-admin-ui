import * as React from "react"
import { cn } from "./cn.ts"
import { FIELD_FOCUS_CLASS, FIELD_MULTILINE_RADIUS_CLASS, FIELD_SURFACE_CLASS } from "./fieldSurface.ts"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        // Shape by role: the field of Input with the multi-line corner (`--control-radius-multiline`).
        "flex field-sizing-content min-h-16 w-full px-(--control-padding-x) py-2 text-base placeholder:text-muted-foreground md:text-sm",
        FIELD_SURFACE_CLASS,
        FIELD_MULTILINE_RADIUS_CLASS,
        FIELD_FOCUS_CLASS,
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
