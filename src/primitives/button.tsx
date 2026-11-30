import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { cn } from "./cn.ts"
import { Slot } from "radix-ui"
import { FIELD_SURFACE_CLASS } from "./fieldSurface.ts"

// Keyboard focus: the 2 px ring (`--ring`) with a 2 px gap in the page colour, so it reads on a fill and beside one.
const FOCUS_CLASS =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/**
 * A secondary button (0.12): the control fill of its context — glass with `--control-shadow` on the page, flat tint in
 * a card, dialog or popover — with the 1 px `--control-edge`; hover lifts by `--control-hover-raise` (only on the page
 * ground), pressed lies flat again. Without the control roles: the outline button before 0.12.
 */
const SECONDARY_CLASS = "border control-button hover:control-button-hover active:control-pressed"

const buttonVariants = cva(
  cn(
    "relative inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,translate,opacity] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    FOCUS_CLASS
  ),
  {
    variants: {
      variant: {
        // The one primary action, the CTA (Save, Create, Add, Release): the action fill (`--primary`) with its text.
        default: "bg-primary font-semibold text-primary-foreground hover:bg-primary/90",
        // Alias of `default` under its role name.
        primary: "bg-primary font-semibold text-primary-foreground hover:bg-primary/90",
        // Alias of `default` under the name of the controls concept.
        cta: "bg-primary font-semibold text-primary-foreground hover:bg-primary/90",
        // A strong second action: the ink fill (the active segment's colours).
        ink: "bg-segment-active font-semibold text-segment-active-foreground hover:bg-segment-active/85",
        // Every other action: the control fill of the context (glass on the page, tint in a card). Never the CTA fill.
        secondary: SECONDARY_CLASS,
        // Alias of `secondary` (its look before 0.12 is the default of the control roles).
        outline: SECONDARY_CLASS,
        ghost: "hover:bg-tint",
        link: "text-brand-emphasis underline-offset-4 hover:underline",
        // A text link with the brand underline (`Alle Kampagnen →`): foreground text, a 2 px brand line under it.
        "link-underline":
          "h-auto px-0 font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-[6px] hover:text-brand-ink has-[>svg]:px-0",
        // A destructive action next to others: red text and edge, the fill only on hover.
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/40 dark:bg-destructive/60",
        // A destructive action next to others: red text on the secondary surface (the edge red at 45 % without the
        // control roles).
        "destructive-outline":
          "border control-button control-button-danger text-destructive hover:control-button-hover active:control-pressed",
        // Alias of `destructive-outline` under the name of the controls concept.
        danger:
          "border control-button control-button-danger text-destructive hover:control-button-hover active:control-pressed",
        // The confirmed destructive action (the button of a confirmation dialog): the red fill.
        "destructive-solid":
          "bg-destructive font-semibold text-white hover:bg-destructive/90 focus-visible:ring-destructive/40 dark:bg-destructive/80",
        // Alias of `destructive-solid` under the name of the controls concept.
        "danger-solid":
          "bg-destructive font-semibold text-white hover:bg-destructive/90 focus-visible:ring-destructive/40 dark:bg-destructive/80",
        // A button that IS a form field (a picker trigger showing its value): the field's surface and edge, text left.
        field: cn(FIELD_SURFACE_CLASS, "justify-start px-(--control-padding-x) font-normal"),
      },
      // Before `size`, so the 24 px sizes keep their own smaller corner.
      rounded: {
        // `--button-radius` (default 12 px, the form field's corner; a pill when the host sets 9999px).
        default: "rounded-(--button-radius)",
        md: "rounded-md",
        lg: "rounded-lg",
        // Only for a control in a bar: the list toolbar's Filters / Clear filters, glass bar buttons.
        full: "rounded-full",
      },
      // S `--control-height-sm` (rows, inline; default 32 px), M `--control-height` (bars, forms, heads; default 36 px), L `--control-height-lg`
      // (dialog footers, empty states; default 40 px).
      size: {
        default: "h-(--control-height) px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-lg px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--control-height-sm) gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-(--control-height-lg) px-6 has-[>svg]:px-4",
        icon: "size-(--control-height)",
        "icon-xs": "size-6 rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-(--control-height-sm)",
        "icon-lg": "size-(--control-height-lg)",
      },
    },
    defaultVariants: {
      variant: "default",
      rounded: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  rounded = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * A running action: a spinner over the label (the width stays), the button disabled and `aria-busy`. Not with
     * `asChild`.
     */
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const busy = loading && !asChild

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={busy ? "" : undefined}
      aria-busy={busy || undefined}
      disabled={busy ? true : disabled}
      className={cn(buttonVariants({ variant, rounded, size, className }), busy && "disabled:opacity-100")}
      {...props}
    >
      {busy ? (
        <>
          <span className="invisible inline-flex items-center gap-[inherit]">{children}</span>
          <span className="absolute inset-0 inline-flex items-center justify-center">
            <Loader2 aria-hidden className="animate-spin" />
          </span>
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
