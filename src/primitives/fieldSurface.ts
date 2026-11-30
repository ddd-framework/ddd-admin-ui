/**
 * Shape by role (0.12: the context decides the look, see "Controls" in components.css):
 * - things you TYPE INTO or pick in a form (Input, Textarea, Select, Combobox, MultiSelect, colour / markdown frames)
 *   are a field: `--control-radius` (single line) or `--control-radius-multiline`, the control fill of their context
 *   (glass on the page, flat tint in a card, dialog or popover), a 1 px `--control-edge` (before 0.12 and by default
 *   the quiet `--field-edge`, ≈ 2 : 1, and the 3 : 1 `--field-edge-strong` on hover and while a list is open);
 * - things that sit in a BAR (the search, a toolbar's menu) are a pill: the tint pill by default, the field's surface
 *   when the host sets the control roles;
 * - a focused field turns solid (`--control-bg-focus`) with the ring, `--control-focus-gap` away from it.
 * Every role is optional: unset, the classes draw the look before 0.12.
 */

/** A field's surface: the context's fill, the edge, the hover; the error state without a layout shift. */
export const FIELD_SURFACE_CLASS =
  'border control-field text-foreground transition-[color,background-color,border-color,box-shadow] hover:control-field-hover aria-invalid:control-field-invalid disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:control-field';

/** A single-line field's corner (`--control-radius`, default 12 px). */
export const FIELD_RADIUS_CLASS = 'rounded-(--control-radius)';

/** A multi-line field's corner (`--control-radius-multiline`, default 12 px): Textarea, markdown and code frames. */
export const FIELD_MULTILINE_RADIUS_CLASS = 'rounded-(--control-radius-multiline)';

/**
 * A control in a bar (search, a toolbar's menu): the pill. The transparent border box keeps an error edge possible
 * without shifting the layout.
 */
export const CONTROL_SURFACE_CLASS =
  'rounded-full border control-bar text-foreground transition-[color,background-color,border-color,box-shadow] hover:control-bar-hover aria-invalid:control-field-invalid disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:control-bar';

/** Keyboard focus of a field: solid fill and the ring (`--control-focus-gap` away). */
export const FIELD_FOCUS_CLASS = 'outline-none focus-visible:control-field-focus';

/** For a frame whose focus lands on an input inside it (MultiSelect, the markdown editor). */
export const FIELD_FOCUS_WITHIN_CLASS = 'focus-within:control-field-focus';

/** An open picker (Select, Combobox, MultiSelect): the strong edge and the focus fill. */
export const FIELD_OPEN_CLASS = 'data-[state=open]:control-field-open';

/** A field's height (M, `--control-height`, default 36 px) and its inline padding (`--control-padding-x`). */
export const FIELD_SIZE_CLASS = 'h-(--control-height) px-(--control-padding-x)';
