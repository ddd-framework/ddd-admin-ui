/**
 * The one control class of every filter (the toolbar voice: `--control-bar-height`, default 32 px, 13 px semibold
 * value, normal-weight placeholder; full width on a phone, a fixed column from `sm`). Search lives in the toolbar,
 * everything else in the Filters panel.
 */
export const FILTER_CONTROL_CLASS =
  'h-(--control-bar-height) w-full text-[13px] font-semibold placeholder:font-normal sm:w-52';
/** One bound of a date range (two pills make a range, "start from – end until"). */
export const FILTER_DATE_CONTROL_CLASS = 'h-(--control-bar-height) w-full text-[13px] font-semibold sm:w-40';
