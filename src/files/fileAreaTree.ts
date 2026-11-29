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
      /** Every area of the group (the count next to a collapsed group). */
      count: number;
      isOpen: boolean;
      /** `group` kinds collapse; a connection is always open. */
      isCollapsible: boolean;
    };

export interface FileAreaTreeSection {
  key: string;
  label: string;
  entries: readonly FileAreaTreeEntry[];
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
}

const matchesText = (filter: string, ...texts: readonly (string | null | undefined)[]): boolean =>
  texts.some(text => (text ?? '').toLocaleLowerCase().includes(filter));

/**
 * The navigator's sections. Order: the sections as given (an area or group naming no or an unknown section goes to the
 * first); inside a section the pinned areas first, then areas and groups in the order of their first area, then groups
 * without an area (a connection with nothing released) in the order given. A filter keeps the areas whose name or
 * detail contain it and the groups whose label or detail contain it (with all their areas); it opens every group and
 * leaves out empty sections. Without a filter, a `group` with more than `collapseAbove` areas is collapsed unless it
 * holds the open area or the reader opened it; a `connection` is always open.
 */
export const buildFileAreaTree = ({
  areas,
  sections = [],
  groups = [],
  filter = '',
  openAreaKey = null,
  toggledGroups,
  collapseAbove = FILE_AREA_GROUP_COLLAPSE_ABOVE,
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

  const areasOfGroup = new Map<string, FileAreaRefView[]>();
  for (const area of areas) {
    if (area.pinned || !area.groupKey || !groupByKey.has(area.groupKey)) continue;
    const members = areasOfGroup.get(area.groupKey) ?? [];
    members.push(area);
    areasOfGroup.set(area.groupKey, members);
  }

  const buildGroupEntry = (group: FileAreaGroupView): FileAreaTreeEntry | null => {
    const members = areasOfGroup.get(group.key) ?? [];
    const groupMatches = filtering && matchesText(needle, group.label, group.detail);
    const shown = !filtering || groupMatches ? members : members.filter(area => matchesText(needle, area.name, area.detail));
    if (filtering && shown.length === 0 && !groupMatches) return null;
    const isCollapsible = group.kind === 'group';
    const holdsOpenArea = openAreaKey !== null && members.some(area => String(area.key) === String(openAreaKey));
    const toggled = toggledGroups?.get(group.key);
    const isOpen = !isCollapsible || filtering || (toggled ?? (holdsOpenArea || members.length <= collapseAbove));
    return { kind: 'group', group, areas: shown, count: members.length, isOpen, isCollapsible };
  };

  const pinnedBySection = new Map<string, FileAreaTreeEntry[]>();
  const entriesBySection = new Map<string, FileAreaTreeEntry[]>();
  const placedGroups = new Set<string>();
  const push = (target: Map<string, FileAreaTreeEntry[]>, sectionKey: string, entry: FileAreaTreeEntry) => {
    const list = target.get(sectionKey) ?? [];
    list.push(entry);
    target.set(sectionKey, list);
  };
  for (const area of areas) {
    const grouped = !area.pinned && area.groupKey ? groupByKey.get(area.groupKey) : undefined;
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
    const entries = [...(pinnedBySection.get(section.key) ?? []), ...(entriesBySection.get(section.key) ?? [])];
    if (entries.length === 0 && (filtering || sections.length === 0)) continue;
    result.push({ key: section.key, label: section.label, entries });
  }
  return result;
};

/** The areas a navigator shows in reading order (keyboard: the next / previous area), groups' areas only when open. */
export const visibleAreasOfTree = (sections: readonly FileAreaTreeSection[]): FileAreaRefView[] =>
  sections.flatMap(section => section.entries.flatMap(entry => (entry.kind === 'area' ? [entry.area] : entry.isOpen ? [...entry.areas] : [])));
