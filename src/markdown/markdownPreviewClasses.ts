/**
 * Classes of the `MarkdownPreview` frame. Lists get their markers back after a host's CSS reset (task lists stay
 * bare); a table is a block of at most the preview's width that scrolls sideways, so a wide table never widens the page
 * on a phone (a table narrower than the preview looks as before).
 */
export const MARKDOWN_PREVIEW_FRAME_CLASS =
  'min-w-0 break-words [&_ol]:list-decimal [&_ul]:list-disc [&_ul.contains-task-list]:list-none [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto';
