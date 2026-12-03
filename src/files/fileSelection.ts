// The selection of the file lists as the Finder has it (board RB DS-19 / DS-20): which rows a click selects, and the
// runs of consecutive selected rows that are drawn as one surface. Pure: no React, no DOM.

/** Where a row stands in its run of consecutive selected rows. */
export type FileSelectionRunPosition = 'single' | 'start' | 'middle' | 'end';

export interface FileSelectionRuns {
  /** The position of every selected key in its run. */
  positions: ReadonlyMap<string, FileSelectionRunPosition>;
  /** The unselected keys directly before a run: their divider line is dropped (no line at a run's edge). */
  beforeRun: ReadonlySet<string>;
}

/**
 * The runs of selected rows in the order they are shown: a run is one surface, rounded only at its outer edge (the
 * first row on top, the last at the bottom, a single row all round); a new run starts only after an unselected row.
 */
export const fileSelectionRunsOf = (orderedKeys: readonly string[], isSelected: (key: string) => boolean): FileSelectionRuns => {
  const positions = new Map<string, FileSelectionRunPosition>();
  const beforeRun = new Set<string>();
  orderedKeys.forEach((key, index) => {
    const previous = index > 0 ? isSelected(orderedKeys[index - 1] as string) : false;
    const next = index < orderedKeys.length - 1 ? isSelected(orderedKeys[index + 1] as string) : false;
    if (!isSelected(key)) {
      if (next) beforeRun.add(key);
      return;
    }
    positions.set(key, previous && next ? 'middle' : previous ? 'end' : next ? 'start' : 'single');
  });
  return { positions, beforeRun };
};

/** A click on a row: `toggle` = ⌘ / Ctrl held, `range` = Shift held. */
export interface FileSelectionClick {
  key: string;
  toggle?: boolean;
  range?: boolean;
}

export interface FileSelectionState {
  /** The selected keys, in the order they are shown. */
  selected: readonly string[];
  /** Where the next Shift-click starts (the last row clicked without Shift); `null`: none. */
  anchor: string | null;
}

/**
 * The selection after a click, as in the Finder: a plain click selects only that row; ⌘ / Ctrl adds or removes it;
 * Shift selects the rows from the anchor to it (⌘ / Ctrl + Shift adds them to the selection). The anchor moves with
 * every click without Shift. Keys that are not shown (`orderedKeys`) are dropped.
 */
export const nextFileSelection = (orderedKeys: readonly string[], current: FileSelectionState, click: FileSelectionClick): FileSelectionState => {
  const shown = (keys: Iterable<string>) => {
    const chosen = new Set(keys);
    return orderedKeys.filter(key => chosen.has(key));
  };
  if (!orderedKeys.includes(click.key)) return current;
  const anchorShown = current.anchor !== null && orderedKeys.includes(current.anchor);
  if (click.range && anchorShown && current.anchor !== click.key) {
    const from = orderedKeys.indexOf(current.anchor as string);
    const to = orderedKeys.indexOf(click.key);
    const range = orderedKeys.slice(Math.min(from, to), Math.max(from, to) + 1);
    return { selected: shown(click.toggle ? [...current.selected, ...range] : range), anchor: current.anchor };
  }
  if (click.toggle) {
    const selected = current.selected.includes(click.key)
      ? current.selected.filter(key => key !== click.key)
      : [...current.selected, click.key];
    return { selected: shown(selected), anchor: click.key };
  }
  return { selected: [click.key], anchor: click.key };
};
