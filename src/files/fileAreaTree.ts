// The navigator of a file manager with many areas, as pure data: sections, pinned areas, groups of one kind (collapsed
// above a count), connection nodes with their areas, and a filter. No React; `FolderTree` draws it.
import type { FileAreaGroupView, FileAreaKey, FileAreaRefView, FileAreaSectionView } from './fileView.ts';

/** Groups with more areas than this start collapsed (default of `FileAreaNavigatorOptions.collapseAbove`). */
export const FILE_AREA_GROUP_COLLAPSE_ABOVE = 8;

/** One row of a navigator section: an area of its own, or a group with its areas. */
export type FileAreaTreeEntry =
  | { kind: 'area'; area: FileAreaRefView }
  | {
      kind: 'group';
      group: FileAreaGroupView;
      /** The areas of the group that pass the filter. */
      areas: readonly FileAreaRefView[];
      /** Every area of the group (the count next to a collapsed group); its own area not counted. */
      count: number;
      isOpen: boolean;
      /**
       * Whether the group opens and closes (a chevron at the end of its row): every group without an own area; one with
       * an own area only when it has other areas. A connection starts open.
       */
      isCollapsible: boolean;
      /** The group's own area (`FileAreaGroupView.areaKey`): its row opens it; `null` = the row only expands. */
      ownArea: FileAreaRefView | null;
    };

export interface FileAreaTreeSection {
  key: string;
  label: string;
  /** The rows drawn first: the pinned ones, then the others up to the section's `visibleLimit`. */
  entries: readonly FileAreaTreeEntry[];
  /** The rows behind the "N more" row (`visibleLimit`); drawn after it while `isMoreOpen`. */
  moreEntries: readonly FileAreaTreeEntry[];
  isMoreOpen: boolean;
  /** The text of the "N more" row (`FileAreaSectionView.moreLabel`). */
  moreLabel: string | null;
  /** The dimmed rows (test areas), after every other row of the section. */
  trailingEntries: readonly FileAreaTreeEntry[];
  /** The number right of the heading (`FileAreaSectionView.showCount`): every row of the section; `null` = none. */
  count: number | null;
}

export interface FileAreaTreeInput {
  areas: readonly FileAreaRefView[];
  sections?: readonly FileAreaSectionView[];
  groups?: readonly FileAreaGroupView[];
  /** The text of the navigator's filter field; blank = no filter. */
  filter?: string;
  /** The open area: its group is open. */
  openAreaKey?: FileAreaKey | null;
  /** Groups the reader opened or closed by hand (key → open). */
  toggledGroups?: ReadonlyMap<string, boolean>;
  collapseAbove?: number;
  /** Sections whose "N more" row the reader opened. */
  expandedSections?: ReadonlySet<string>;
}

const matchesText = (filter: string, ...texts: readonly (string | null | undefined)[]): boolean =>
  texts.some(text => (text ?? '').toLocaleLowerCase().includes(filter));

const isDimmedEntry = (entry: FileAreaTreeEntry): boolean => (entry.kind === 'area' ? entry.area.dimmed === true : entry.group.dimmed === true);

/**
 * The navigator's sections. Order: the sections as given (an area or group naming no or an unknown section goes to the
 * first); inside a section the pinned areas first, then areas and groups in the order of their first area, then groups
 * without an area (a connection with nothing released) in the order given, then the dimmed rows (test areas). A
 * filter keeps the areas whose name or detail contain it and the groups whose label or detail (or own area's name)
 * contain it (with all their areas); it opens every group and leaves out empty sections. Without a filter, a `group` with more than
 * `collapseAbove` areas is collapsed unless it holds the open area or the reader opened it; a `connection` starts open
 * and the reader may close it; a section with a `visibleLimit` keeps its rows after the first ones (pinned, dimmed and the open area's row
 * not counted) behind a "N more" row.
 */
export const buildFileAreaTree = ({
  areas,
  sections = [],
  groups = [],
  filter = '',
  openAreaKey = null,
  toggledGroups,
  collapseAbove = FILE_AREA_GROUP_COLLAPSE_ABOVE,
  expandedSections,
}: FileAreaTreeInput): FileAreaTreeSection[] => {
  const sectionList: FileAreaSectionView[] = sections.length > 0 ? [...sections] : [{ key: '', label: '' }];
  const knownSections = new Set(sectionList.map(section => section.key));
  const firstSectionKey = sectionList[0]?.key ?? '';
  const sectionOf = (sectionKey: string | null | undefined): string =>
    sectionKey !== null && sectionKey !== undefined && knownSections.has(sectionKey) ? sectionKey : firstSectionKey;
  const groupByKey = new Map<string, FileAreaGroupView>();
  for (const group of groups) if (!groupByKey.has(group.key)) groupByKey.set(group.key, group);
  const needle = filter.trim().toLocaleLowerCase();
  const filtering = needle !== '';
  const isOpenArea = (area: FileAreaRefView): boolean => openAreaKey !== null && String(area.key) === String(openAreaKey);

  // a group's own area (`areaKey`): its row, never one of its areas below
  const ownAreaOfGroup = new Map<string, FileAreaRefView>();
  const groupOfOwnArea = new Map<string, FileAreaGroupView>();
  for (const group of groupByKey.values()) {
    if (group.kind !== 'group' || group.areaKey === null || group.areaKey === undefined) continue;
    const ownArea = areas.find(area => String(area.key) === String(group.areaKey));
    if (!ownArea || groupOfOwnArea.has(String(ownArea.key))) continue;
    ownAreaOfGroup.set(group.key, ownArea);
    groupOfOwnArea.set(String(ownArea.key), group);
  }

  const areasOfGroup = new Map<string, FileAreaRefView[]>();
  for (const area of areas) {
    if (groupOfOwnArea.has(String(area.key))) continue;
    if (area.pinned || !area.groupKey || !groupByKey.has(area.groupKey)) continue;
    const members = areasOfGroup.get(area.groupKey) ?? [];
    members.push(area);
    areasOfGroup.set(area.groupKey, members);
  }

  const buildGroupEntry = (group: FileAreaGroupView): FileAreaTreeEntry | null => {
    const members = areasOfGroup.get(group.key) ?? [];
    const ownArea = ownAreaOfGroup.get(group.key) ?? null;
    const groupMatches = filtering && (matchesText(needle, group.label, group.detail) || (ownArea !== null && matchesText(needle, ownArea.name, ownArea.detail)));
    const shown = !filtering || groupMatches ? members : members.filter(area => matchesText(needle, area.name, area.detail));
    if (filtering && shown.length === 0 && !groupMatches) return null;
    const isCollapsible = ownArea === null || members.length > 0;
    const holdsOpenArea = members.some(isOpenArea) || (ownArea !== null && isOpenArea(ownArea));
    const toggled = toggledGroups?.get(group.key);
    // a connection starts open (its few drives are what it is for); a `group` opens when small or when it holds the open area
    const startsOpen = group.kind === 'connection' || holdsOpenArea || (!group.startsCollapsed && members.length <= collapseAbove);
    const isOpen = isCollapsible && (filtering || (toggled ?? startsOpen));
    return { kind: 'group', group, areas: shown, count: members.length, isOpen, isCollapsible, ownArea };
  };
  const holdsOpenArea = (entry: FileAreaTreeEntry): boolean =>
    entry.kind === 'area'
      ? isOpenArea(entry.area)
      : (areasOfGroup.get(entry.group.key) ?? []).some(isOpenArea) || (entry.ownArea !== null && isOpenArea(entry.ownArea));

  const pinnedBySection = new Map<string, FileAreaTreeEntry[]>();
  const entriesBySection = new Map<string, FileAreaTreeEntry[]>();
  const placedGroups = new Set<string>();
  const push = (target: Map<string, FileAreaTreeEntry[]>, sectionKey: string, entry: FileAreaTreeEntry) => {
    const list = target.get(sectionKey) ?? [];
    list.push(entry);
    target.set(sectionKey, list);
  };
  for (const area of areas) {
    const grouped = groupOfOwnArea.get(String(area.key)) ?? (!area.pinned && area.groupKey ? groupByKey.get(area.groupKey) : undefined);
    if (grouped) {
      if (placedGroups.has(grouped.key)) continue;
      placedGroups.add(grouped.key);
      const entry = buildGroupEntry(grouped);
      if (entry) push(entriesBySection, sectionOf(grouped.sectionKey), entry);
      continue;
    }
    if (filtering && !matchesText(needle, area.name, area.detail)) continue;
    push(area.pinned ? pinnedBySection : entriesBySection, sectionOf(area.sectionKey), { kind: 'area', area });
  }
  for (const group of groupByKey.values()) {
    if (placedGroups.has(group.key)) continue;
    const entry = buildGroupEntry(group);
    if (entry) push(entriesBySection, sectionOf(group.sectionKey), entry);
  }

  const result: FileAreaTreeSection[] = [];
  for (const section of sectionList) {
    const pinned = pinnedBySection.get(section.key) ?? [];
    const others = entriesBySection.get(section.key) ?? [];
    const regular = others.filter(entry => !isDimmedEntry(entry));
    const trailingEntries = others.filter(isDimmedEntry);
    if (pinned.length + others.length === 0 && (filtering || sections.length === 0)) continue;
    const limit = section.visibleLimit;
    const limited = !filtering && limit !== undefined && limit >= 0 && regular.length > limit;
    const shown = limited ? regular.filter((entry, index) => index < limit || holdsOpenArea(entry)) : regular;
    const moreEntries = limited ? regular.filter((entry, index) => index >= limit && !holdsOpenArea(entry)) : [];
    result.push({
      key: section.key,
      label: section.label,
      entries: [...pinned, ...shown],
      moreEntries,
      isMoreOpen: moreEntries.length > 0 && expandedSections?.has(section.key) === true,
      moreLabel: section.moreLabel ?? null,
      trailingEntries,
      count: section.showCount ? others.length : null,
    });
  }
  return result;
};

/** The entries of a section in reading order: the first ones, the "more" ones while open, the dimmed ones. */
export const shownEntriesOfSection = (section: FileAreaTreeSection): FileAreaTreeEntry[] => [
  ...section.entries,
  ...(section.isMoreOpen ? section.moreEntries : []),
  ...section.trailingEntries,
];

/**
 * The areas a navigator shows in reading order (keyboard: the next / previous area): a group's own area always, its
 * other areas only while it is open.
 */
export const visibleAreasOfTree = (sections: readonly FileAreaTreeSection[]): FileAreaRefView[] =>
  sections.flatMap(section =>
    shownEntriesOfSection(section).flatMap(entry =>
      entry.kind === 'area' ? [entry.area] : [...(entry.ownArea ? [entry.ownArea] : []), ...(entry.isOpen ? entry.areas : [])]
    )
  );

/** The initials of a name for a small mark (`North Harbour` → `NH`, `[TEST] Sample World` → `TS`): the first letter of its first two words. */
export const fileAreaMarkOf = (name: string): string =>
  (name.match(/[\p{L}\p{N}]+/gu) ?? [])
    .slice(0, 2)
    .map(word => word.charAt(0))
    .join('')
    .toLocaleUpperCase();
