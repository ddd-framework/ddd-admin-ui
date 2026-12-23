/**
 * Layout rules of `FormActions`, kept free of React so they can be tested on their own.
 */

/**
 * The row of a drawer's pinned footer: the buttons always sit at the end (right in LTR); a change status, when shown,
 * takes the start with its own `mr-auto`. Without `justify-end` the buttons would move to the start as soon as no
 * status is shown.
 */
export const FORM_ACTIONS_DRAWER_ROW_CLASS = 'flex flex-wrap-reverse items-center justify-end gap-2';

export interface ChangeStatusVisibilityInput {
  /** `FormActions.showChangeStatus`: `true` / `false` decide, `undefined` = the automatic rule. */
  showChangeStatus: boolean | undefined;
  /** A change state is known: a surrounding react-hook-form form, or the `isDirty` prop. */
  hasChangeState: boolean;
  /** The actions carry a primary action (the save). */
  hasPrimary: boolean;
}

/**
 * Whether `FormActions` shows "Unsaved changes" / "No changes". Never without a known change state. Automatic
 * (`showChangeStatus` unset): only next to a primary action — a row with only Close / Cancel has nothing to save, so a
 * "No changes" there says nothing. `true` shows it also without a primary, `false` never.
 */
export const isChangeStatusShown = ({ showChangeStatus, hasChangeState, hasPrimary }: ChangeStatusVisibilityInput): boolean => {
  if (!hasChangeState || showChangeStatus === false) return false;
  return showChangeStatus === true || hasPrimary;
};
